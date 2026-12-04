import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ALL_CARDS, SKILLS, questionById } from '../content'
import { Heatmap, describe } from '../components/Heatmap'
import { PageHeader, ProgressBar, SKILL_STYLE, Empty } from '../components/ui'
import { checkIn, db, dayKey } from '../lib/db'
import { useCheckins, useDayStats, useNextStep, useProgress, useSettings } from '../lib/stats'

const TYPE_LABEL = { lesson: '📖 Bài giảng', exercise: '✍️ Bài tập', test: '📝 Bài test', flashcard: '🃏 Flashcard', project: '🚀 Project' } as const

export default function Overview() {
  const stats = useDayStats()
  const progress = useProgress()
  const next = useNextStep()
  const settings = useSettings()
  const today = dayKey()
  const [selected, setSelected] = useState(today)
  const todayPts = stats.get(today)?.points ?? 0
  const ck = useCheckins()

  const dayActs = useLiveQuery(() => db.activity.where('date').equals(selected).reverse().sortBy('at'), [selected], [])
  const review = useLiveQuery(async () => {
    const results = await db.testResults.orderBy('at').reverse().toArray()
    const latest = new Map<string, boolean>()
    for (const r of results) for (const a of r.answers) if (!latest.has(a.qid)) latest.set(a.qid, a.correct)
    const wrongQs = [...latest.entries()].filter(([, ok]) => !ok).map(([qid]) => questionById(qid)).filter(Boolean)
    const cards = (await db.flashcards.where('status').equals('review').toArray()).map((f) => ALL_CARDS.find((c) => c.card.id === f.id)).filter(Boolean)
    return { wrongQs, cards }
  }, [], { wrongQs: [], cards: [] })
  const recentTests = useLiveQuery(() => db.testResults.orderBy('at').reverse().limit(5).toArray(), [], [])

  // Hiển thị gộp nhóm các hoạt động trong ngày được chọn
  const grouped = new Map<string, { title: string; type: keyof typeof TYPE_LABEL; n: number }>()
  for (const a of dayActs) {
    const k = a.type === 'flashcard' ? 'flashcard' : a.type + a.refId
    const g = grouped.get(k) ?? { title: a.type === 'flashcard' ? 'Ôn thẻ' : a.title, type: a.type, n: 0 }
    g.n++
    grouped.set(k, g)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Tổng quan" subtitle="Học đều mỗi ngày, mỗi ô vuông là một ngày cố gắng." />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <p className="text-sm text-slate-500">Chuỗi điểm danh</p>
          <p className="mt-1 text-3xl font-bold">🔥 {ck.streak} <span className="text-base font-medium text-slate-500">ngày</span></p>
          {ck.today ? (
            <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">✓ Đã điểm danh hôm nay</p>
          ) : (
            <button className="btn-primary mt-2 w-full" onClick={() => checkIn()}>📅 Điểm danh hôm nay</button>
          )}
          <p className="mt-2 text-xs text-slate-500">Dài nhất {ck.best} ngày · Tổng {ck.total} ngày điểm danh</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Mục tiêu hôm nay</p>
          <p className="mt-1 text-3xl font-bold">{todayPts}<span className="text-base font-medium text-slate-500">/{settings.dailyGoal} điểm</span></p>
          <div className="mt-2"><ProgressBar value={todayPts / Math.max(1, settings.dailyGoal)} className={todayPts >= settings.dailyGoal ? 'bg-emerald-500' : 'bg-indigo-500'} /></div>
        </div>
        <div className="card flex flex-col justify-between">
          <p className="text-sm text-slate-500">Học tiếp</p>
          {next ? (
            <Link to={`/learn/${next.skill.id}/${next.topic.id}?tab=${next.tab}`} className="mt-2 block rounded-xl bg-indigo-600 px-4 py-3 text-white hover:bg-indigo-500">
              <span className="block text-xs opacity-80">{next.skill.name} · {next.topic.title}</span>
              <span className="font-semibold">{next.label} →</span>
            </Link>
          ) : <p className="mt-2 text-sm">Bạn đã hoàn thành toàn bộ nội dung hiện có! 🎉</p>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {SKILLS.map((s) => {
          const p = progress.bySkill[s.id] ?? { done: 0, total: 1 }
          return (
            <Link key={s.id} to={`/learn/${s.id}`} className="card transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${SKILL_STYLE[s.id].soft}`}>{SKILL_STYLE[s.id].icon}</span>
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-slate-500">{p.done}/{p.total} mục hoàn thành</p>
                </div>
              </div>
              <div className="mt-3"><ProgressBar value={p.done / p.total} className={SKILL_STYLE[s.id].bar} /></div>
            </Link>
          )
        })}
      </div>

      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Bản đồ nhiệt học tập</h2>
          <span className="text-xs text-slate-500">Rê chuột để xem nhanh, bấm để xem chi tiết</span>
        </div>
        <Heatmap stats={stats} selected={selected} onSelect={setSelected} />
        {stats.size === 0 && <p className="mt-2 text-sm text-slate-500">Chưa có hoạt động nào. Hãy học bài đầu tiên, hoặc vào <Link to="/settings" className="text-indigo-600 underline">Cài đặt</Link> và bấm "Thêm dữ liệu demo" để xem thử heatmap.</p>}
        <div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
          <p className="text-sm font-semibold">{new Date(selected + 'T00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <p className="text-xs text-slate-500">{describe(stats.get(selected))}{stats.get(selected)?.points ? ` · ${stats.get(selected)!.points} điểm` : ''}</p>
          {grouped.size > 0 && (
            <ul className="mt-2 space-y-1 text-sm">
              {[...grouped.values()].map((g, i) => <li key={i}>{TYPE_LABEL[g.type]}: {g.title}{g.n > 1 ? ` (×${g.n})` : ''}</li>)}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-semibold">Cần ôn lại</h2>
          {review.wrongQs.length === 0 && review.cards.length === 0 ? (
            <Empty>Chưa có gì cần ôn. Câu sai trong bài test và thẻ đánh dấu "Cần ôn lại" sẽ xuất hiện ở đây.</Empty>
          ) : (
            <ul className="space-y-2 text-sm">
              {review.wrongQs.slice(0, 6).map((w) => w && (
                <li key={w.question.id} className="flex items-start justify-between gap-2">
                  <span><span className="chip mr-1 bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-200">Câu sai</span>{w.question.prompt.replace(/[`*]/g, '').slice(0, 90)}</span>
                  <Link className="shrink-0 text-indigo-600 hover:underline dark:text-indigo-300" to={`/learn/${w.ref.skill.id}/${w.ref.topic.id}?tab=lesson`}>Ôn bài</Link>
                </li>
              ))}
              {review.cards.length > 0 && (
                <li className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                  <span><span className="chip mr-1 bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">Flashcard</span>{review.cards.length} thẻ đang "Cần ôn lại"</span>
                  <Link className="text-indigo-600 hover:underline dark:text-indigo-300" to="/flashcards?status=review">Ôn ngay</Link>
                </li>
              )}
            </ul>
          )}
        </div>
        <div className="card">
          <h2 className="mb-3 font-semibold">Bài test gần đây</h2>
          {recentTests.length === 0 ? <Empty>Chưa làm bài test nào. <Link to="/tests" className="text-indigo-600 underline">Làm bài test đầu tiên</Link></Empty> : (
            <ul className="space-y-2 text-sm">
              {recentTests.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2">
                  <span>{t.title}<span className="ml-2 text-xs text-slate-400">{new Date(t.at).toLocaleDateString('vi-VN')}</span></span>
                  <span className={`chip ${t.score / t.total >= 0.8 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'}`}>{t.score}/{t.total}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
