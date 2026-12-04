import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ALL_CARDS, ALL_TOPICS, SKILLS } from '../content'
import { Markdown } from '../components/Markdown'
import { Empty, PageHeader, SKILL_STYLE } from '../components/ui'
import { db, dayKey, logActivity, type FlashRow } from '../lib/db'

const TAG = { concept: 'Khái niệm', syntax: 'Cú pháp', trap: 'Bẫy thường gặp' } as const
const BOX_DAYS = [0, 1, 3, 7, 14, 30]

export default function Flashcards() {
  const [params, setParams] = useSearchParams()
  const skill = params.get('skill') ?? 'all'
  const topic = params.get('topic') ?? 'all'
  const status = params.get('status') ?? 'all'
  const [shuffled, setShuffled] = useState(false)
  const [seed, setSeed] = useState(0)
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const states = useLiveQuery(() => db.flashcards.toArray(), [], [] as FlashRow[])
  const stateMap = useMemo(() => new Map(states.map((s) => [s.id, s])), [states])
  const today = dayKey()

  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v === 'all') p.delete(k)
    else p.set(k, v)
    if (k === 'skill') p.delete('topic')
    setParams(p, { replace: true })
    setI(0)
    setFlipped(false)
  }

  // Danh sách thẻ theo bộ lọc. Chỉ tính lại khi đổi bộ lọc/xáo trộn để thẻ không "nhảy" khi vừa đánh dấu.
  const deck = useMemo(() => {
    let list = ALL_CARDS.filter((c) => (skill === 'all' || c.skill === skill) && (topic === 'all' || c.topicId === topic))
    if (status !== 'all') {
      list = list.filter((c) => {
        const s = stateMap.get(c.card.id)
        if (status === 'new') return !s
        if (status === 'due') return !s || s.due <= today
        return s?.status === status
      })
    }
    if (shuffled) {
      list = [...list]
      for (let k = list.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1))
        ;[list[k], list[j]] = [list[j], list[k]]
      }
    }
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skill, topic, status, shuffled, seed])

  const cur = deck[Math.min(i, deck.length - 1)]

  const rate = useCallback(async (s: 'review' | 'known') => {
    if (!cur) return
    const prev = stateMap.get(cur.card.id)
    const box = s === 'known' ? Math.min((prev?.box ?? 0) + 1, BOX_DAYS.length - 1) : 0
    const due = new Date()
    due.setDate(due.getDate() + BOX_DAYS[box])
    await db.flashcards.put({ id: cur.card.id, status: s, box, due: dayKey(due), at: Date.now() })
    await logActivity('flashcard', cur.card.id, cur.card.front.slice(0, 60), cur.skill)
    setFlipped(false)
    setI((x) => Math.min(x + 1, deck.length))
  }, [cur, stateMap, deck.length])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return
      if (e.code === 'Space') { e.preventDefault(); setFlipped((f) => !f) }
      else if (e.key === '1') rate('review')
      else if (e.key === '2') rate('known')
      else if (e.key === 'ArrowRight') { setFlipped(false); setI((x) => Math.min(x + 1, deck.length - 1)) }
      else if (e.key === 'ArrowLeft') { setFlipped(false); setI((x) => Math.max(x - 1, 0)) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [rate, deck.length])

  const known = deck.filter((c) => stateMap.get(c.card.id)?.status === 'known').length
  const finished = i >= deck.length && deck.length > 0

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Flashcard" subtitle="Lật thẻ, tự đánh giá, ôn lại thẻ chưa nhớ. Phím tắt: Space lật · 1 Cần ôn lại · 2 Đã nhớ · ← → chuyển thẻ." />
      <div className="card mb-4 flex flex-wrap items-center gap-3">
        <select className="input w-auto" value={skill} onChange={(e) => set('skill', e.target.value)} aria-label="Kỹ năng">
          <option value="all">Mọi kỹ năng</option>
          {SKILLS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="input w-auto" value={topic} onChange={(e) => set('topic', e.target.value)} aria-label="Chủ đề">
          <option value="all">Mọi chủ đề</option>
          {ALL_TOPICS.filter((t) => skill === 'all' || t.skill.id === skill).map((t) => <option key={t.topic.id} value={t.topic.id}>{t.topic.title}</option>)}
        </select>
        <select className="input w-auto" value={status} onChange={(e) => set('status', e.target.value)} aria-label="Trạng thái">
          <option value="all">Mọi trạng thái</option>
          <option value="due">Đến hạn ôn hôm nay</option>
          <option value="new">Chưa học</option>
          <option value="review">Cần ôn lại</option>
          <option value="known">Đã nhớ</option>
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={shuffled} onChange={(e) => { setShuffled(e.target.checked); setI(0); setFlipped(false) }} /> Xáo trộn</label>
        {shuffled && <button className="btn-ghost px-2 py-1" onClick={() => { setSeed(seed + 1); setI(0) }}>🔀 Xáo lại</button>}
      </div>

      {deck.length === 0 ? (
        <Empty>Không có thẻ nào khớp bộ lọc.</Empty>
      ) : finished ? (
        <div className="card text-center">
          <p className="text-4xl">🎉</p>
          <p className="mt-2 font-semibold">Đã ôn hết {deck.length} thẻ</p>
          <p className="text-sm text-slate-500">{known} thẻ đã nhớ · {deck.length - known} thẻ cần ôn tiếp</p>
          <div className="mt-4 flex justify-center gap-2">
            <button className="btn-primary" onClick={() => { setI(0); setSeed(seed + 1) }}>Ôn lại từ đầu</button>
            <button className="btn-ghost" onClick={() => set('status', 'review')}>Chỉ ôn thẻ cần ôn lại</button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-2 flex justify-between text-xs text-slate-500">
            <span>Thẻ {i + 1}/{deck.length} · <span className={SKILL_STYLE[cur.skill].text}>{cur.topicTitle}</span>{cur.card.tag && ` · ${TAG[cur.card.tag]}`}</span>
            <span>{stateMap.get(cur.card.id)?.status === 'known' ? '✓ Đã nhớ' : stateMap.get(cur.card.id)?.status === 'review' ? '↻ Cần ôn lại' : 'Thẻ mới'}</span>
          </div>
          <div className="flip h-72 cursor-pointer select-none" onClick={() => setFlipped(!flipped)}>
            <div className={`flip-inner h-full ${flipped ? 'flipped' : ''}`}>
              <div className="flip-face card flex flex-col items-center justify-center p-8 text-center">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-indigo-500">Mặt trước</p>
                <Markdown className="prose-lg">{cur.card.front}</Markdown>
                <p className="mt-6 text-xs text-slate-400">Bấm hoặc nhấn Space để lật</p>
              </div>
              <div className="flip-face flip-back card flex flex-col items-center justify-center overflow-auto bg-indigo-50 p-8 text-center dark:bg-slate-900">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-600">Mặt sau</p>
                <Markdown>{cur.card.back}</Markdown>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-2">
            <button className="btn-ghost" disabled={i === 0} onClick={() => { setFlipped(false); setI(i - 1) }}>←</button>
            <div className="flex gap-2">
              <button className="btn bg-amber-500 text-white hover:bg-amber-400" onClick={() => rate('review')}>↻ Cần ôn lại (1)</button>
              <button className="btn-success" onClick={() => rate('known')}>✓ Đã nhớ (2)</button>
            </div>
            <button className="btn-ghost" disabled={i >= deck.length - 1} onClick={() => { setFlipped(false); setI(i + 1) }}>→</button>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full bg-indigo-500 transition-all" style={{ width: `${((i + 1) / deck.length) * 100}%` }} /></div>
        </>
      )}
    </div>
  )
}
