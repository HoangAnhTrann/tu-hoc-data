import { useState } from 'react'
import { SQL_TABLES, salesFlat } from '../content/dataset'
import { colName, parseCell, type Grid, type SqlResult } from '../runners'

const fmt = (v: unknown) => (v === null || v === undefined ? <span className="text-slate-400">NULL</span> : typeof v === 'number' ? v.toLocaleString('en-US', { maximumFractionDigits: 4 }) : String(v))

export function ResultTable({ result, max = 50 }: { result: SqlResult; max?: number }) {
  if (!result.columns.length) return <p className="text-sm text-slate-500">Truy vấn không trả về dòng nào.</p>
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
      <table className="min-w-full text-left text-xs">
        <thead className="bg-slate-100 dark:bg-slate-800">
          <tr>{result.columns.map((c, i) => <th key={i} className="px-2 py-1.5 font-semibold">{c}</th>)}</tr>
        </thead>
        <tbody>
          {result.values.slice(0, max).map((r, i) => (
            <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
              {r.map((v, j) => <td key={j} className="whitespace-nowrap px-2 py-1 font-mono">{fmt(v)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="bg-slate-50 px-2 py-1 text-[11px] text-slate-500 dark:bg-slate-900">{result.values.length} dòng{result.values.length > max ? ` (hiện ${max})` : ''}</div>
    </div>
  )
}

/** Xem nhanh 5 bảng của CSDL mẫu */
export function SqlSchema() {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div className="space-y-1.5">
      {SQL_TABLES.map((t) => (
        <div key={t.name} className="rounded-lg border border-slate-200 dark:border-slate-800">
          <button className="flex w-full items-center justify-between px-3 py-2 text-left text-sm" onClick={() => setOpen(open === t.name ? null : t.name)}>
            <span>
              <span className="font-mono font-semibold">{t.name}</span> <span className="text-slate-500">· {t.note} · {t.rows.length} dòng</span>
            </span>
            <span className="text-xs text-slate-400">{open === t.name ? 'Ẩn' : 'Xem'}</span>
          </button>
          <div className="px-3 pb-2 font-mono text-[11px] text-slate-500">{t.cols.join(', ')}</div>
          {open === t.name && <div className="p-2 pt-0"><ResultTable result={{ columns: t.cols, values: t.rows }} /></div>}
        </div>
      ))}
    </div>
  )
}

export function PythonFiles() {
  return (
    <div className="space-y-2 text-sm">
      <p className="text-slate-600 dark:text-slate-300">Thư mục làm việc là <code>/data</code>, có sẵn: <code>sales.csv</code>, <code>customers.csv</code>, <code>products.csv</code>. Ví dụ: <code>import pandas as pd; df = pd.read_csv("sales.csv")</code>.</p>
      <ResultTable result={{ columns: salesFlat.cols, values: salesFlat.rows.slice(0, 5) }} />
    </div>
  )
}

/** Hiển thị lưới bảng tính với tên cột/số dòng, tô ô đích */
export function SheetGrid({ grid, target, value }: { grid: Grid; target?: string; value?: unknown }) {
  const t = target ? parseCell(target) : null
  const cols = Math.max(...grid.map((r) => r.length), t ? t.col + 1 : 0)
  const rows = Math.max(grid.length, t ? t.row + 1 : 0)
  return (
    <div className="max-h-80 overflow-auto rounded-lg border border-slate-300 dark:border-slate-700">
      <table className="border-collapse font-mono text-[11px]">
        <thead className="sticky top-0 z-10">
          <tr>
            <th className="w-8 border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
            {Array.from({ length: cols }, (_, c) => (
              <th key={c} className="min-w-16 border border-slate-300 bg-slate-100 px-1 font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">{colName(c)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r}>
              <td className="border border-slate-300 bg-slate-100 px-1 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-800">{r + 1}</td>
              {Array.from({ length: cols }, (_, c) => {
                const isT = t && t.row === r && t.col === c
                const v = isT && value !== undefined ? value : grid[r]?.[c]
                return (
                  <td key={c} className={`whitespace-nowrap border border-slate-200 px-1.5 py-0.5 dark:border-slate-800 ${r === 0 ? 'font-semibold' : ''} ${isT ? 'bg-amber-100 outline-2 -outline-offset-2 outline-amber-500 dark:bg-amber-900/40' : ''} ${typeof v === 'number' ? 'text-right' : ''}`}>
                    {v === null || v === undefined ? (isT ? '?' : '') : typeof v === 'number' ? v.toLocaleString('en-US', { maximumFractionDigits: 6 }) : String(v)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
