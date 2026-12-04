import MiniSearch from 'minisearch'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ALL_CARDS, ALL_EXERCISES, ALL_TOPICS, SKILLS } from '../content'
import { Empty, LEVEL_LABEL, PageHeader, SKILL_STYLE } from '../components/ui'
import type { Level, SkillId } from '../types'

interface Doc { id: string; kind: 'topic' | 'exercise' | 'card'; skill: SkillId; title: string; text: string; url: string; topicTitle: string; level?: Level }

const strip = (s: string) => s.replace(/[`*#>|_-]/g, ' ')
// Bỏ dấu tiếng Việt để tìm "vong lap" vẫn ra "vòng lặp"
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

const DOCS: Doc[] = [
  ...ALL_TOPICS.map(({ skill, topic }) => ({ id: topic.id, kind: 'topic' as const, skill: skill.id, title: topic.title, text: `${topic.summary} ${strip(topic.lesson)}`, url: `/learn/${skill.id}/${topic.id}`, topicTitle: topic.title })),
  ...ALL_EXERCISES.map(({ skill, topic, exercise, group }) => ({
    id: exercise.id, kind: 'exercise' as const, skill: skill.id, title: exercise.title,
    text: exercise.kind === 'code' ? strip(exercise.prompt) : strip(exercise.question.prompt),
    url: `/learn/${skill.id}/${topic.id}?tab=${group}`, topicTitle: topic.title, level: exercise.level,
  })),
  ...ALL_CARDS.map((c) => ({ id: c.card.id, kind: 'card' as const, skill: c.skill, title: strip(c.card.front), text: strip(c.card.back), url: `/flashcards?topic=${c.topicId}`, topicTitle: c.topicTitle })),
]

const KIND = { topic: '📖 Bài giảng', exercise: '✍️ Bài tập', card: '🃏 Flashcard' }

export default function Search() {
  const [params, setParams] = useSearchParams()
  const qText = params.get('q') ?? ''
  const [skill, setSkill] = useState<'all' | SkillId>('all')
  const [kind, setKind] = useState<'all' | Doc['kind']>('all')
  const [level, setLevel] = useState<'all' | Level>('all')

  const ms = useMemo(() => {
    const m = new MiniSearch<Doc>({ fields: ['title', 'text', 'topicTitle'], storeFields: ['id'], processTerm: (t) => fold(t), searchOptions: { boost: { title: 3, topicTitle: 1.5 }, prefix: true, fuzzy: 0.2 } })
    m.addAll(DOCS)
    return m
  }, [])
  const byId = useMemo(() => new Map(DOCS.map((d) => [d.id, d])), [])

  const results = (qText.trim() ? ms.search(qText).map((r) => byId.get(r.id as string)!) : DOCS.filter((d) => d.kind === 'topic'))
    .filter((d) => (skill === 'all' || d.skill === skill) && (kind === 'all' || d.kind === kind) && (level === 'all' || d.level === level))

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Tìm kiếm bài học" subtitle="Tìm trong bài giảng, bài tập và flashcard. Gõ không dấu cũng được." />
      <input autoFocus className="input mb-3 py-3 text-base" placeholder='Ví dụ: "left join", "vlookup", "vòng lặp"...' value={qText} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <select className="input w-auto" value={skill} onChange={(e) => setSkill(e.target.value as typeof skill)} aria-label="Kỹ năng">
          <option value="all">Mọi kỹ năng</option>
          {SKILLS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="input w-auto" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} aria-label="Loại">
          <option value="all">Mọi loại</option>
          <option value="topic">Bài giảng</option>
          <option value="exercise">Bài tập</option>
          <option value="card">Flashcard</option>
        </select>
        <select className="input w-auto" value={level} onChange={(e) => setLevel(e.target.value as typeof level)} aria-label="Độ khó">
          <option value="all">Mọi độ khó</option>
          {(['easy', 'medium', 'hard'] as Level[]).map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
        </select>
      </div>
      {results.length === 0 ? <Empty>Không tìm thấy kết quả.</Empty> : (
        <ul className="space-y-2">
          {results.slice(0, 60).map((d) => (
            <li key={d.kind + d.id}>
              <Link to={d.url} className="card block p-4 hover:border-indigo-400">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{KIND[d.kind]}</span>
                  <span className={SKILL_STYLE[d.skill].text}>{SKILL_STYLE[d.skill].icon} {SKILLS.find((s) => s.id === d.skill)?.name}</span>
                  {d.kind !== 'topic' && <span>· {d.topicTitle}</span>}
                  {d.level && <span>· {LEVEL_LABEL[d.level]}</span>}
                </div>
                <p className="mt-1 font-medium">{d.title}</p>
                <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{d.text.slice(0, 200)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
