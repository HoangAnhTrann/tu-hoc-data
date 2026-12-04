import type { Database, SqlJsStatic } from 'sql.js'
import { PY_FILES, SQL_SCHEMA } from '../content/dataset'
import type { CodeExercise } from '../types'

// ================= Python =================
export interface PyResult { stdout: string; error: string | null; testError: string | null }
let worker: Worker | null = null
let seq = 0
const TIMEOUT_MS = 20000

function getWorker() {
  if (!worker) worker = new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' })
  return worker
}

export function runPython(code: string, tests?: string, onStatus?: (s: 'loading' | 'running') => void): Promise<PyResult> {
  const w = getWorker()
  const id = ++seq
  return new Promise((resolve) => {
    let started = false
    const timer = setTimeout(() => {
      // vòng lặp vô hạn hoặc chạy quá lâu: hủy worker và tạo lại ở lần sau
      w.terminate()
      worker = null
      resolve({ stdout: '', error: `Hết thời gian chạy (${TIMEOUT_MS / 1000}s). Kiểm tra vòng lặp vô hạn?`, testError: null })
    }, TIMEOUT_MS + 40000) // lần đầu cần thời gian tải Pyodide
    const handler = (e: MessageEvent) => {
      if (e.data.id !== id) return
      if (e.data.status === 'loading' || e.data.status === 'running') {
        onStatus?.(e.data.status)
        if (e.data.status === 'running' && !started) started = true
        return
      }
      clearTimeout(timer)
      w.removeEventListener('message', handler)
      resolve({ stdout: e.data.stdout, error: e.data.error, testError: e.data.testError })
    }
    w.addEventListener('message', handler)
    w.postMessage({ id, code, tests, files: PY_FILES })
  })
}

// ================= SQL =================
let SQL: SqlJsStatic | null = null
export interface SqlResult { columns: string[]; values: unknown[][] }

async function freshDb(): Promise<Database> {
  if (!SQL) SQL = await (await import('sql.js')).default(typeof window === 'undefined' ? undefined : { locateFile: () => `${import.meta.env.BASE_URL}sql-wasm-browser.wasm` })
  const d = new SQL.Database()
  d.run(SQL_SCHEMA)
  return d
}

/** Chạy truy vấn trên CSDL mẫu mới (mỗi lần một bản sạch). Trả về kết quả của câu lệnh cuối cùng có kết quả. */
export async function runSql(query: string): Promise<SqlResult> {
  const d = await freshDb()
  try {
    const res = d.exec(query)
    const last = res[res.length - 1]
    return last ? { columns: last.columns, values: last.values } : { columns: [], values: [] }
  } finally {
    d.close()
  }
}

// ================= Excel =================
export type Grid = (string | number | null)[][]
/** Đặt công thức vào ô `cell` trên lưới và trả về giá trị tính được */
// Thư viện tính công thức khá nặng nên chỉ tải khi cần
let HF: typeof import('hyperformula').HyperFormula | null = null
export async function evalExcel(grid: Grid, cell: string, formula: string): Promise<{ value: unknown; error: string | null }> {
  if (!HF) HF = (await import('hyperformula')).HyperFormula
  const HyperFormula = HF
  const data = grid.map((r) => r.slice())
  const { col, row } = parseCell(cell)
  while (data.length <= row) data.push([])
  while (data[row].length <= col) data[row].push(null)
  const f = normalizeFormula(formula)
  data[row][col] = f
  try {
    const hf = HyperFormula.buildFromArray(data as never, { licenseKey: 'gpl-v3', dateFormats: ['YYYY-MM-DD', 'DD/MM/YYYY'] })
    const v = hf.getCellValue({ sheet: 0, col, row })
    hf.destroy()
    if (v && typeof v === 'object' && 'type' in v) {
      const err = v as { type: string; message?: string }
      return { value: null, error: `#${err.type}${err.message ? ': ' + err.message : ''}` }
    }
    return { value: v, error: null }
  } catch (err) {
    return { value: null, error: String(err) }
  }
}
/** HyperFormula cần TRUE()/FALSE() dạng hàm; Excel cho phép viết TRUE/FALSE trần. Không đổi phần trong nháy kép. */
function normalizeFormula(formula: string) {
  let f = formula.trim()
  if (!f.startsWith('=')) f = '=' + f
  return f
    .split(/("[^"]*")/)
    .map((part) => (part.startsWith('"') ? part : part.replace(/\b(TRUE|FALSE)\b(?!\s*\()/gi, (m) => m.toUpperCase() + '()')))
    .join('')
}
export function parseCell(cell: string) {
  const m = /^([A-Z]+)(\d+)$/i.exec(cell.trim())
  if (!m) throw new Error('Địa chỉ ô không hợp lệ: ' + cell)
  let col = 0
  for (const ch of m[1].toUpperCase()) col = col * 26 + (ch.charCodeAt(0) - 64)
  return { col: col - 1, row: Number(m[2]) - 1 }
}
export const colName = (i: number) => {
  let s = ''
  i++
  while (i > 0) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26) }
  return s
}

// ================= Chấm điểm =================
export interface GradeResult {
  correct: boolean
  message: string
  output?: string
  table?: SqlResult
  expectedTable?: SqlResult
}

const norm = (v: unknown) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v === null || v === undefined ? null : String(v))

export async function grade(ex: CodeExercise, answer: string, onStatus?: (s: string) => void): Promise<GradeResult> {
  const c = ex.check
  if (c.type === 'python-output' || c.type === 'python-tests') {
    const r = await runPython(answer, c.type === 'python-tests' ? c.tests : undefined, onStatus)
    if (r.error) return { correct: false, message: 'Code bị lỗi khi chạy:\n' + r.error, output: r.stdout }
    if (c.type === 'python-output') {
      const ok = r.stdout.trim().replace(/\s+\n/g, '\n') === c.expected.trim()
      return { correct: ok, output: r.stdout, message: ok ? 'Chính xác! Output khớp với yêu cầu.' : `Output chưa khớp.\nMong đợi:\n${c.expected}` }
    }
    if (r.testError) return { correct: false, output: r.stdout, message: 'Chưa qua bài kiểm tra:\n' + r.testError }
    return { correct: true, output: r.stdout, message: 'Chính xác! Code qua tất cả bài kiểm tra.' }
  }
  if (c.type === 'sql') {
    let got: SqlResult
    try {
      got = await runSql(answer)
    } catch (err) {
      return { correct: false, message: 'Truy vấn bị lỗi: ' + String((err as Error).message ?? err) }
    }
    const exp = await runSql(ex.solution)
    if (got.columns.length !== exp.columns.length)
      return { correct: false, table: got, expectedTable: exp, message: `Số cột chưa đúng: bạn trả về ${got.columns.length} cột, cần ${exp.columns.length} cột (${exp.columns.join(', ')}).` }
    if (got.values.length !== exp.values.length)
      return { correct: false, table: got, expectedTable: exp, message: `Số dòng chưa đúng: bạn trả về ${got.values.length} dòng, cần ${exp.values.length} dòng.` }
    const key = (r: unknown[]) => JSON.stringify(r.map(norm))
    let a = got.values.map(key)
    let b = exp.values.map(key)
    if (!c.orderMatters) { a = a.slice().sort(); b = b.slice().sort() }
    const ok = a.every((x, i) => x === b[i])
    return {
      correct: ok,
      table: got,
      expectedTable: exp,
      message: ok ? 'Chính xác! Kết quả khớp với đáp án.' : c.orderMatters ? 'Dữ liệu hoặc thứ tự dòng chưa khớp với đáp án.' : 'Giá trị trong kết quả chưa khớp với đáp án.',
    }
  }
  // excel
  const mine = await evalExcel(c.grid, c.cell, answer)
  if (mine.error) return { correct: false, message: 'Công thức bị lỗi: ' + mine.error }
  const exp = await evalExcel(c.grid, c.cell, ex.solution)
  const ok = norm(mine.value) === norm(exp.value)
  return { correct: ok, output: String(mine.value), message: ok ? `Chính xác! Kết quả = ${mine.value}` : `Kết quả của bạn là ${mine.value}, chưa đúng. Hãy kiểm tra vùng tham chiếu và điều kiện.` }
}
