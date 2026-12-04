import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { askAI, hasAI, type AIMessage } from '../ai/mentor'
import type { ChatMsg } from '../lib/db'
import { Markdown } from './Markdown'

export const QUICK_PROMPTS = [
  { label: 'Tôi bị kẹt', text: 'Tôi đang bị kẹt ở bước này, chưa biết bắt đầu từ đâu. Hãy gợi ý cho tôi bằng câu hỏi.' },
  { label: 'Kiểm tra logic giúp tôi', text: 'Hãy kiểm tra logic đoạn sau của tôi, chỉ ra chỗ sai (nếu có) nhưng đừng viết lại lời giải:\n\n' },
  { label: 'Giải thích lỗi này', text: 'Tôi gặp thông báo lỗi sau, nó có nghĩa là gì và tôi nên kiểm tra chỗ nào?\n\n' },
  { label: 'Chia nhỏ bước tiếp theo', text: 'Hãy giúp tôi chia nhỏ bước tiếp theo thành các việc cụ thể.' },
  { label: 'Review code VBA', text: 'Hãy review đoạn VBA sau: lỗi tiềm ẩn, cách đặt tên, hiệu năng:\n\n' },
]

/**
 * Khung chat với AI Mentor. `context` được gửi kèm (ẩn) ở đầu cuộc trò chuyện.
 * `history` và `onHistory` cho phép lưu lịch sử (ví dụ trong project).
 */
export function MentorChat({ context, history, onHistory, compact }: {
  context: string
  history?: ChatMsg[]
  onHistory?: (h: ChatMsg[]) => void
  compact?: boolean
}) {
  const [local, setLocal] = useState<ChatMsg[]>([])
  const msgs = history ?? local
  const setMsgs = (h: ChatMsg[]) => (onHistory ? onHistory(h) : setLocal(h))
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [msgs.length, busy])

  if (!hasAI())
    return (
      <div className="rounded-xl border border-dashed border-indigo-300 bg-indigo-50/60 p-4 text-sm dark:border-indigo-800 dark:bg-indigo-950/30">
        <p className="font-semibold">AI Mentor cần API key của bạn</p>
        <p className="mt-1 text-slate-600 dark:text-slate-300">App không thu phí và không có server riêng, nên AI chạy bằng key bạn tự tạo (Google Gemini có tầng miễn phí). Key chỉ lưu trên máy bạn.</p>
        <Link to="/settings" className="btn-primary mt-3">Nhập API key</Link>
      </div>
    )

  async function send(text: string, wantSolution = false) {
    const content = (wantSolution ? '[YÊU CẦU LỜI GIẢI]\n' : '') + text.trim()
    if (!content.trim()) return
    const next = [...msgs, { role: 'user' as const, content, at: Date.now() }]
    setMsgs(next)
    setInput('')
    setBusy(true)
    setError('')
    try {
      const convo: AIMessage[] = [{ role: 'user', content: `Bối cảnh (không cần nhắc lại):\n${context}` }, { role: 'assistant', content: 'Đã hiểu bối cảnh. Bạn cần hỗ trợ gì?' }, ...next.map(({ role, content }) => ({ role, content }))]
      const reply = await askAI(convo)
      setMsgs([...next, { role: 'assistant', content: reply, at: Date.now() }])
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className={`space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-3 dark:bg-slate-950 ${compact ? 'max-h-72' : 'max-h-[28rem] min-h-48'}`}>
        {msgs.length === 0 && <p className="text-sm text-slate-500">Mô tả chỗ bạn đang vướng, hoặc dán code/query/công thức của bạn. Mentor sẽ gợi mở từng bước trước khi đưa lời giải.</p>}
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
              {m.role === 'user' ? <pre className="whitespace-pre-wrap font-sans">{m.content.replace('[YÊU CẦU LỜI GIẢI]\n', '🔓 Xin lời giải: ')}</pre> : <Markdown className="prose-sm">{m.content}</Markdown>}
            </div>
          </div>
        ))}
        {busy && <p className="animate-pulse text-sm text-slate-500">Mentor đang suy nghĩ...</p>}
        <div ref={endRef} />
      </div>
      {error && <p className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">Lỗi gọi AI: {error}</p>}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((p) => (
          <button key={p.label} className="chip border border-slate-300 bg-white py-1 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800" onClick={() => setInput(p.text + input)}>
            {p.label}
          </button>
        ))}
      </div>
      <textarea
        className="input min-h-24 font-mono"
        placeholder="Nhập câu hỏi hoặc dán code... (Ctrl + Enter để gửi)"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') send(input) }}
      />
      <div className="flex flex-wrap justify-end gap-2">
        <button className="btn-ghost" disabled={busy || msgs.length < 4} title="Mở sau ít nhất 2 lượt gợi ý" onClick={() => send(input || 'Tôi đã thử nhưng vẫn chưa làm được, hãy cho tôi lời giải hoàn chỉnh và giải thích từng bước.', true)}>
          🔓 Xem lời giải
        </button>
        <button className="btn-primary" disabled={busy || !input.trim()} onClick={() => send(input)}>Gửi</button>
      </div>
    </div>
  )
}
