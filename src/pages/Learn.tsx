import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { SKILLS, exerciseKey, lessonKey, skillById, skillTest, topicById, topicTest } from '../content'
import { ExerciseView } from '../components/ExerciseView'
import { Markdown } from '../components/Markdown'
import { Empty, LEVEL_LABEL, PageHeader, ProgressBar, SKILL_STYLE, Tabs } from '../components/ui'
import { db, markDone } from '../lib/db'
import { useProgress } from '../lib/stats'
import type { Level } from '../types'

export function SkillsIndex() {
  const progress = useProgress()
  return (
    <div>
      <PageHeader title="3 kỹ năng" subtitle="Mỗi chủ đề gồm bài giảng, bài tập trọng tâm, bài tự rèn luyện, bài test và flashcard." />
      <div className="grid gap-4 md:grid-cols-3">
        {SKILLS.map((s) => {
          const p = progress.bySkill[s.id] ?? { done: 0, total: 1 }
          const ready = s.modules.filter((m) => m.topics.length).length
          return (
            <Link key={s.id} to={`/learn/${s.id}`} className="card transition hover:-translate-y-0.5 hover:shadow-md">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${SKILL_STYLE[s.id].soft}`}>{SKILL_STYLE[s.id].icon}</span>
              <h2 className="mt-3 text-lg font-semibold">{s.name}</h2>
              <p className="text-sm text-slate-500">{s.tagline}</p>
              <p className="mt-2 text-xs text-slate-500">{s.modules.length} module · {ready} module đã có nội dung</p>
              <div className="mt-3"><ProgressBar value={p.done / p.total} className={SKILL_STYLE[s.id].bar} label="Tiến độ" /></div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function SkillPage() {
  const { skillId } = useParams()
  const skill = skillById(skillId ?? '')
  const progress = useProgress()
  const best = useLiveQuery(async () => {
    const rows = await db.testResults.where('skill').equals(skillId ?? '').toArray()
    const m = new Map<string, number>()
    for (const r of rows) m.set(r.testId, Math.max(m.get(r.testId) ?? 0, r.score / r.total))
    return m
  }, [skillId], new Map<string, number>())
  if (!skill) return <Empty>Không tìm thấy kỹ năng.</Empty>
  const p = progress.bySkill[skill.id] ?? { done: 0, total: 1 }
  const st = skillTest(skill)
  return (
    <div>
      <PageHeader
        title={<span>{SKILL_STYLE[skill.id].icon} {skill.name}</span>}
        subtitle={skill.tagline}
        right={<Link to={`/tests/${encodeURIComponent(st.id)}`} className="btn-primary">📝 Test tổng hợp ({st.questions.length} câu)</Link>}
      />
      <div className="card mb-6"><ProgressBar value={p.done / p.total} className={SKILL_STYLE[skill.id].bar} label={`${p.done}/${p.total} mục hoàn thành (bài giảng + bài tập)`} /></div>
      <ol className="space-y-4">
        {skill.modules.map((m, mi) => (
          <li key={m.id} className="card">
            <h2 className="font-semibold"><span className="mr-2 text-slate-400">Module {mi + 1}</span>{m.title}</h2>
            {m.topics.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">🛠 Đang biên soạn: nội dung sẽ được bổ sung ở các phiên bản sau.</p>
            ) : (
              <div className="mt-3 grid gap-2">
                {m.topics.map((t) => {
                  const items = [lessonKey(t.id), ...[...t.focus, ...t.practice].map((e) => exerciseKey(e.id))]
                  const d = items.filter((i) => progress.done.has(i)).length
                  const score = best.get(topicTest({ skill, moduleTitle: m.title, topic: t }).id)
                  return (
                    <Link key={t.id} to={`/learn/${skill.id}/${t.id}`} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 hover:border-indigo-400 dark:border-slate-800">
                      <span className={`h-2.5 w-2.5 rounded-full ${d === items.length ? 'bg-emerald-500' : d > 0 ? 'bg-amber-400' : 'bg-slate-300 dark:bg-slate-700'}`} title={d === items.length ? 'Hoàn thành' : d > 0 ? 'Đang học' : 'Chưa học'} />
                      <span className="flex-1">
                        <span className="font-medium">{t.title}</span>
                        <span className="block text-xs text-slate-500">{t.summary}</span>
                      </span>
                      {score !== undefined && <span className="chip bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-200">Test {Math.round(score * 100)}%</span>}
                      <span className="w-28"><ProgressBar value={d / items.length} className={SKILL_STYLE[skill.id].bar} /></span>
                    </Link>
                  )
                })}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

type Tab = 'lesson' | 'focus' | 'practice' | 'test'

export function TopicPage() {
  const { skillId, topicId } = useParams()
  const ref = topicById(topicId ?? '')
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'lesson'
  const [level, setLevel] = useState<Level | 'all'>('all')
  const lessonDone = useLiveQuery(() => db.progress.get(lessonKey(topicId ?? '')), [topicId])
  useEffect(() => { window.scrollTo(0, 0) }, [topicId])

  if (!ref || ref.skill.id !== skillId) return <Empty>Không tìm thấy chủ đề.</Empty>
  const { skill, topic, moduleTitle } = ref
  const practice = topic.practice.filter((e) => level === 'all' || e.level === level)
  const allTopics = skill.modules.flatMap((m) => m.topics)
  const idx = allTopics.findIndex((t) => t.id === topic.id)
  const prev = allTopics[idx - 1]
  const next = allTopics[idx + 1]
  const test = topicTest(ref)

  return (
    <div>
      <nav className="mb-2 text-sm text-slate-500">
        <Link to="/learn" className="hover:underline">Kỹ năng</Link> / <Link to={`/learn/${skill.id}`} className="hover:underline">{skill.name}</Link> / <span>{moduleTitle}</span>
      </nav>
      <PageHeader title={topic.title} subtitle={topic.summary} />
      <Tabs<Tab>
        value={tab}
        onChange={(t) => setParams({ tab: t }, { replace: true })}
        tabs={[
          { id: 'lesson', label: <>📖 Bài giảng {lessonDone && '✓'}</> },
          { id: 'focus', label: `🎯 Bài tập trọng tâm (${topic.focus.length})` },
          { id: 'practice', label: `🏋️ Tự rèn luyện (${topic.practice.length})` },
          { id: 'test', label: `📝 Test & Flashcard` },
        ]}
      />

      {tab === 'lesson' && (
        <div className="card">
          <Markdown>{topic.lesson}</Markdown>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            {lessonDone ? (
              <span className="text-sm font-medium text-emerald-600">✓ Đã học bài này</span>
            ) : (
              <button className="btn-success" onClick={async () => {
                await markDone(lessonKey(topic.id), skill.id, topic.id, 'lesson', topic.title)
                setParams({ tab: 'focus' })
              }}>✓ Đánh dấu đã học và làm bài tập</button>
            )}
            {lessonDone && <button className="btn-primary" onClick={() => setParams({ tab: 'focus' })}>Làm bài tập trọng tâm →</button>}
          </div>
        </div>
      )}

      {tab === 'focus' && (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">Bài cốt lõi kiểm tra đúng khái niệm vừa học. Có 3 nấc gợi ý; lời giải và giải thích mở sau khi nộp.</p>
          {topic.focus.map((e, i) => <ExerciseView key={e.id} exercise={e} skill={skill.id} topic={topic} index={i + 1} />)}
        </div>
      )}

      {tab === 'practice' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-slate-500">Mức độ:</span>
            {(['all', 'easy', 'medium', 'hard'] as const).map((l) => (
              <button key={l} onClick={() => setLevel(l)} className={`chip border py-1 ${level === l ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200' : 'border-slate-300 dark:border-slate-700'}`}>
                {l === 'all' ? 'Tất cả' : LEVEL_LABEL[l]}
              </button>
            ))}
          </div>
          {practice.map((e, i) => <ExerciseView key={e.id} exercise={e} skill={skill.id} topic={topic} index={i + 1} />)}
        </div>
      )}

      {tab === 'test' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card">
            <h3 className="font-semibold">📝 Bài test chủ đề</h3>
            <p className="mt-1 text-sm text-slate-500">{test.questions.length} câu: trắc nghiệm, đọc hiểu code/output, điền khuyết, sắp xếp. Chấm tự động và giải thích từng đáp án.</p>
            <Link to={`/tests/${encodeURIComponent(test.id)}`} className="btn-primary mt-4">Làm bài test</Link>
          </div>
          <div className="card">
            <h3 className="font-semibold">🃏 Flashcard</h3>
            <p className="mt-1 text-sm text-slate-500">{topic.flashcards.length} thẻ ôn nhanh: khái niệm, cú pháp, bẫy thường gặp.</p>
            <Link to={`/flashcards?topic=${topic.id}`} className="btn-primary mt-4">Ôn flashcard</Link>
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-between gap-2 text-sm">
        {prev ? <Link className="btn-ghost" to={`/learn/${skill.id}/${prev.id}`}>← {prev.title}</Link> : <span />}
        {next ? <Link className="btn-ghost" to={`/learn/${skill.id}/${next.id}`}>{next.title} →</Link> : <span />}
      </div>
    </div>
  )
}
