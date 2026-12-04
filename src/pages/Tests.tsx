import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ALL_TOPICS, SKILLS, skillTest, testById, topicTest } from '../content'
import { QuestionView, answerText, isCorrect, type Answer } from '../components/QuestionView'
import { Empty, PageHeader, SKILL_STYLE } from '../components/ui'
import { db, logActivity, type TestResultRow } from '../lib/db'
import type { Question } from '../types'

export function TestsIndex() {
  const results = useLiveQuery(() => db.testResults.toArray(), [], [] as TestResultRow[])
  const best = new Map<string, TestResultRow>()
  for (const r of results) {
    const b = best.get(r.testId)
    if (!b || r.score / r.total > b.score / b.total) best.set(r.testId, r)
  }
  const badge = (id: string) => {
    const b = best.get(id)
    return b ? <span className={`chip ${b.score / b.total >= 0.8 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'}`}>Cao nhất {b.score}/{b.total}</span> : <span className="chip bg-slate-100 text-slate-500 dark:bg-slate-800">Chưa làm</span>
  }
  return (
    <div>
      <PageHeader title="Bài test" subtitle="Test theo chủ đề hoặc tổng hợp từng kỹ năng. Chấm tự động, giải thích từng đáp án." />
      <div className="space-y-6">
        {SKILLS.map((s) => {
          const st = skillTest(s)
          return (
            <section key={s.id} className="card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{SKILL_STYLE[s.id].icon} {s.name}</h2>
                <div className="flex items-center gap-2">{badge(st.id)}<Link to={`/tests/${encodeURIComponent(st.id)}`} className="btn-primary">Test tổng hợp ({st.questions.length} câu)</Link></div>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {ALL_TOPICS.filter((t) => t.skill.id === s.id).map((t) => {
                  const tt = topicTest(t)
                  return (
                    <Link key={tt.id} to={`/tests/${encodeURIComponent(tt.id)}`} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm hover:border-indigo-400 dark:border-slate-800">
                      <span>{t.topic.title} <span className="text-xs text-slate-400">· {tt.questions.length} câu</span></span>
                      {badge(tt.id)}
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

const shuffle = <T,>(a: T[]) => {
  const x = [...a]
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[x[i], x[j]] = [x[j], x[i]]
  }
  return x
}

export function TestRunner() {
  const { testId } = useParams()
  const test = testById(decodeURIComponent(testId ?? ''))
  const [started, setStarted] = useState(false)
  const [timed, setTimed] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [submitted, setSubmitted] = useState(false)
  const [left, setLeft] = useState(0)
  const [onlyWrong, setOnlyWrong] = useState(false)
  const history = useLiveQuery(() => db.testResults.where('testId').equals(test?.id ?? '').sortBy('at'), [test?.id], [])

  const submit = useCallback(async () => {
    if (!test || submitted) return
    setSubmitted(true)
    const detail = questions.map((q) => ({ qid: q.id, given: answerText(q, answers[q.id]), correct: isCorrect(q, answers[q.id]) }))
    const score = detail.filter((d) => d.correct).length
    await db.testResults.add({ testId: test.id, title: test.title, skill: test.skill, score, total: questions.length, answers: detail, at: Date.now() })
    await logActivity('test', test.id, test.title, test.skill)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [test, submitted, questions, answers])

  useEffect(() => {
    if (!started || !timed || submitted) return
    if (left <= 0) { submit(); return }
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [started, timed, left, submitted, submit])

  const score = useMemo(() => questions.filter((q) => isCorrect(q, answers[q.id])).length, [questions, answers])

  if (!test) return <Empty>Không tìm thấy bài test.</Empty>

  if (!started)
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader title={test.title} subtitle={`${test.questions.length} câu hỏi`} />
        <div className="card space-y-4">
          <p className="text-sm">Các dạng câu: trắc nghiệm một/nhiều đáp án, đọc output/query/code, điền khuyết, sắp xếp dòng code. Thứ tự câu được xáo trộn mỗi lần làm.</p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} /> Hẹn giờ ({Math.ceil(test.questions.length * 1.5)} phút, tự nộp khi hết giờ)
          </label>
          <button className="btn-primary" onClick={() => { setQuestions(shuffle(test.questions)); setLeft(Math.ceil(test.questions.length * 1.5) * 60); setStarted(true) }}>Bắt đầu</button>
          {history.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold">Lịch sử điểm</p>
              <div className="flex h-24 items-end gap-1">
                {history.slice(-20).map((h) => (
                  <div key={h.id} className="flex-1 rounded-t bg-indigo-400 dark:bg-indigo-600" style={{ height: `${Math.max(4, (h.score / h.total) * 100)}%` }} title={`${new Date(h.at).toLocaleString('vi-VN')}: ${h.score}/${h.total}`} />
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">{history.length} lần làm · gần nhất {history[history.length - 1].score}/{history[history.length - 1].total}</p>
            </div>
          )}
        </div>
      </div>
    )

  const answered = questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== '').length
  const shown = submitted && onlyWrong ? questions.filter((q) => !isCorrect(q, answers[q.id])) : questions

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={test.title} subtitle={submitted ? 'Kết quả' : `Đã trả lời ${answered}/${questions.length}`} right={timed && !submitted ? <span className={`chip px-3 py-1 text-sm ${left < 60 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 dark:bg-slate-800'}`}>⏱ {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span> : undefined} />

      {submitted && (
        <div className="card mb-6 flex flex-wrap items-center gap-6">
          <div className="relative h-24 w-24">
            <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="3.5" />
              <circle cx="18" cy="18" r="15.9" fill="none" className={score / questions.length >= 0.8 ? 'stroke-emerald-500' : score / questions.length >= 0.5 ? 'stroke-amber-500' : 'stroke-rose-500'} strokeWidth="3.5" strokeDasharray={`${(score / questions.length) * 100} 100`} strokeLinecap="round" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xl font-bold">{Math.round((score / questions.length) * 100)}%</span>
          </div>
          <div className="flex-1">
            <p className="text-lg font-semibold">Đúng {score}/{questions.length} câu</p>
            <p className="text-sm text-slate-500">{score === questions.length ? 'Xuất sắc! Bạn đã nắm chắc chủ đề này.' : `${questions.length - score} câu sai đã được thêm vào mục "Cần ôn lại" ở trang Tổng quan.`}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} /> Chỉ xem câu sai</label>
              <button className="btn-ghost" onClick={() => { setAnswers({}); setSubmitted(false); setQuestions(shuffle(test.questions)); setLeft(Math.ceil(test.questions.length * 1.5) * 60) }}>↺ Làm lại</button>
              {test.topicId && <Link className="btn-ghost" to={`/flashcards?topic=${test.topicId}`}>🃏 Ôn flashcard</Link>}
            </div>
          </div>
        </div>
      )}

      <ol className="space-y-4">
        {shown.map((q) => (
          <li key={q.id} className="card">
            <p className="mb-2 text-xs font-semibold text-slate-400">Câu {questions.indexOf(q) + 1} · {{ single: 'Trắc nghiệm', multi: 'Nhiều đáp án', output: 'Đọc hiểu', fill: 'Điền khuyết', order: 'Sắp xếp' }[q.type]}</p>
            <QuestionView q={q} value={answers[q.id]} onChange={(a) => setAnswers((s) => ({ ...s, [q.id]: a }))} reveal={submitted} />
          </li>
        ))}
      </ol>
      {!submitted && (
        <div className="sticky bottom-4 mt-6 flex justify-end">
          <button className="btn-primary px-6 py-3 shadow-lg" onClick={submit}>Nộp bài ({answered}/{questions.length})</button>
        </div>
      )}
    </div>
  )
}
