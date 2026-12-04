import { useEffect, useMemo } from 'react'
import type { Question } from '../types'
import { CodeBlock } from './CodeEditor'
import { Markdown } from './Markdown'

/** Câu trả lời: single/output → số; multi → số[]; fill → chuỗi; order → mảng chỉ số dòng gốc theo thứ tự người học xếp */
export type Answer = number | number[] | string | undefined

const normText = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()

export function isCorrect(q: Question, a: Answer): boolean {
  if (a === undefined) return false
  switch (q.type) {
    case 'single':
    case 'output':
      return a === q.answer
    case 'multi': {
      const want = [...((q.answer as number[]) ?? [])].sort().join(',')
      return Array.isArray(a) && [...a].sort().join(',') === want
    }
    case 'fill':
      return typeof a === 'string' && (q.accept ?? []).some((x) => normText(x) === normText(a))
    case 'order':
      return Array.isArray(a) && a.every((v, i) => v === i) && a.length === (q.options?.length ?? 0)
  }
}

export function answerText(q: Question, a: Answer): string {
  if (a === undefined || (Array.isArray(a) && !a.length && q.type !== 'order')) return '(bỏ trống)'
  if (q.type === 'fill') return String(a)
  if (q.type === 'order') return (a as number[]).map((i) => q.options![i].trim()).join(' / ')
  const arr = Array.isArray(a) ? a : [a as number]
  return arr.map((i) => q.options?.[i]).join(', ')
}

export function correctText(q: Question): string {
  if (q.type === 'fill') return (q.accept ?? []).join(' hoặc ')
  if (q.type === 'order') return q.options!.map((x) => x.trim()).join(' / ')
  const arr = Array.isArray(q.answer) ? q.answer : [q.answer as number]
  return arr.map((i) => q.options?.[i]).join(', ')
}

/** Thứ tự xáo trộn ổn định theo id câu hỏi (để thứ tự không đổi mỗi lần render) */
function seededShuffle(n: number, seed: string) {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0
  const idx = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) & 0x7fffffff
    const j = h % (i + 1)
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  if (idx.every((v, i) => v === i) && n > 1) idx.reverse()
  return idx
}

export function QuestionView({ q, value, onChange, reveal }: { q: Question; value: Answer; onChange: (a: Answer) => void; reveal?: boolean }) {
  const initialOrder = useMemo(() => (q.type === 'order' ? seededShuffle(q.options!.length, q.id) : []), [q])
  const order = q.type === 'order' ? ((value as number[]) ?? initialOrder) : []
  useEffect(() => {
    if (q.type === 'order' && value === undefined) onChange(initialOrder)
  }, [q, value, initialOrder, onChange])
  const ok = reveal ? isCorrect(q, value) : null

  const optClass = (i: number, selected: boolean) => {
    const correctSet = Array.isArray(q.answer) ? q.answer : [q.answer]
    if (reveal && correctSet.includes(i)) return 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
    if (reveal && selected) return 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
    return selected ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40' : 'border-slate-200 hover:border-slate-400 dark:border-slate-700'
  }

  return (
    <div className="space-y-3">
      <Markdown className="prose-sm">{q.prompt}</Markdown>
      {q.code && <CodeBlock code={q.code} lang={q.codeLang} />}

      {(q.type === 'single' || q.type === 'output' || q.type === 'multi') && (
        <div className="grid gap-2">
          {q.type === 'multi' && <p className="text-xs text-slate-500">Chọn tất cả đáp án đúng.</p>}
          {q.options!.map((opt, i) => {
            const selected = q.type === 'multi' ? Array.isArray(value) && value.includes(i) : value === i
            return (
              <button
                key={i}
                disabled={reveal}
                onClick={() => {
                  if (q.type === 'multi') {
                    const cur = Array.isArray(value) ? value : []
                    onChange(cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i])
                  } else onChange(i)
                }}
                className={`flex items-start gap-3 rounded-xl border-2 px-3 py-2 text-left text-sm transition ${optClass(i, selected)}`}
              >
                <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${q.type === 'multi' ? 'rounded' : 'rounded-full'} border text-[10px] font-bold ${selected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-400'}`}>
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="font-mono text-[13px]">{opt}</span>
              </button>
            )
          })}
        </div>
      )}

      {q.type === 'fill' && (
        <input
          className="input font-mono"
          placeholder="Nhập câu trả lời..."
          value={(value as string) ?? ''}
          disabled={reveal}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {q.type === 'order' && (
        <div className="space-y-1.5">
          <p className="text-xs text-slate-500">Dùng nút ↑ ↓ để sắp xếp các dòng.</p>
          {order.map((orig, pos) => (
            <div key={orig} className="flex items-center gap-2">
              <pre className="flex-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-[13px] dark:border-slate-700 dark:bg-slate-900">{q.options![orig]}</pre>
              {!reveal && (
                <div className="flex gap-1">
                  <button className="btn-ghost px-2 py-1" disabled={pos === 0} aria-label="Lên" onClick={() => { const n = [...order]; [n[pos - 1], n[pos]] = [n[pos], n[pos - 1]]; onChange(n) }}>↑</button>
                  <button className="btn-ghost px-2 py-1" disabled={pos === order.length - 1} aria-label="Xuống" onClick={() => { const n = [...order]; [n[pos + 1], n[pos]] = [n[pos], n[pos + 1]]; onChange(n) }}>↓</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {reveal && (
        <div className={`rounded-xl p-3 text-sm ${ok ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200' : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'}`}>
          <p className="font-semibold">{ok ? 'Chính xác!' : 'Chưa đúng.'} {!ok && <span className="font-normal">Đáp án: <span className="font-mono">{correctText(q)}</span></span>}</p>
          <div className="mt-1"><Markdown className="prose-sm">{q.explanation}</Markdown></div>
        </div>
      )}
    </div>
  )
}
