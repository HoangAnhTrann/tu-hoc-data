import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PROJECT_TEMPLATES, STAGES } from '../content/projects'
import { MentorChat } from '../components/MentorChat'
import { Empty, LEVEL_LABEL, LEVEL_STYLE, PageHeader, SKILL_STYLE } from '../components/ui'
import { db, logActivity, type ProjectRow } from '../lib/db'
import type { ProjectTemplate, SkillId } from '../types'

const SKILL_NAME: Record<SkillId, string> = { python: 'Python', sql: 'SQL', excel: 'Excel/VBA' }

async function createProject(p: Omit<ProjectRow, 'id' | 'createdAt' | 'updatedAt' | 'stage' | 'notes' | 'chat'>) {
  const id = `prj-${Date.now().toString(36)}`
  await db.projects.add({ ...p, id, stage: 0, notes: ['', '', '', ''], chat: [], createdAt: Date.now(), updatedAt: Date.now() })
  await logActivity('project', id, `Tạo project: ${p.title}`)
  return id
}

function fromTemplate(t: ProjectTemplate) {
  return createProject({
    title: t.title,
    description: `${t.description}\n\nDữ liệu: ${t.dataset}\nSản phẩm cần nộp: ${t.deliverables.join('; ')}${t.source ? `\nTham khảo: ${t.source.label} (${t.source.url})` : ''}`,
    skills: t.skills,
    templateId: t.id,
    checklist: t.stages.map((s) => s.map((text) => ({ text, done: false }))),
  })
}

export function ProjectsIndex() {
  const mine = useLiveQuery(() => db.projects.orderBy('updatedAt').reverse().toArray(), [], [] as ProjectRow[])
  const nav = useNavigate()
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [skills, setSkills] = useState<SkillId[]>(['python'])

  return (
    <div>
      <PageHeader title="Project cuối khóa & AI Mentor" subtitle="Chọn đề mẫu hoặc tự đặt đề tài. Mỗi project đi qua 4 chặng, AI Mentor gợi mở từng bước để bạn tự làm." />

      {mine.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 font-semibold">Project của tôi</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {mine.map((p) => {
              const total = p.checklist.flat().length
              const done = p.checklist.flat().filter((c) => c.done).length
              return (
                <Link key={p.id} to={`/projects/${p.id}`} className="card hover:border-indigo-400">
                  <p className="font-semibold">{p.title}</p>
                  <p className="mt-1 text-xs text-slate-500">Chặng {p.stage + 1}/4: {STAGES[p.stage].name} · {done}/{total} việc xong</p>
                  <div className="mt-2 flex gap-1">{STAGES.map((s) => <span key={s.id} className={`h-1.5 flex-1 rounded-full ${s.id < p.stage ? 'bg-emerald-500' : s.id === p.stage ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-800'}`} />)}</div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <section className="mb-8">
        <h2 className="mb-3 font-semibold">Đề mẫu</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {PROJECT_TEMPLATES.map((t) => (
            <div key={t.id} className="card flex flex-col">
              <div className="flex flex-wrap items-center gap-1.5">
                {t.skills.map((s) => <span key={s} className={`chip ${SKILL_STYLE[s].soft} ${SKILL_STYLE[s].text}`}>{SKILL_STYLE[s].icon} {SKILL_NAME[s]}</span>)}
                <span className={`chip ${LEVEL_STYLE[t.level]}`}>{LEVEL_LABEL[t.level]}</span>
              </div>
              <p className="mt-2 font-semibold">{t.title}</p>
              <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{t.description}</p>
              <p className="mt-2 text-xs text-slate-500">Dữ liệu: {t.dataset}</p>
              <button className="btn-primary mt-3 self-start" onClick={async () => nav(`/projects/${await fromTemplate(t)}`)}>Bắt đầu project này</button>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="font-semibold">Tự đặt đề tài</h2>
        <p className="mt-1 text-sm text-slate-500">Dán mô tả đề bài bạn sưu tầm (Kaggle, bài tuyển dụng, công việc thực tế...) hoặc tự viết. AI Mentor sẽ giúp chia nhỏ khi bạn bắt đầu.</p>
        <div className="mt-3 space-y-3">
          <input className="input" placeholder="Tên project, ví dụ: Phân tích chi tiêu cá nhân 6 tháng" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="input min-h-28" placeholder="Mô tả đề bài, dữ liệu có sẵn, kết quả mong muốn, link nguồn tham khảo..." value={desc} onChange={(e) => setDesc(e.target.value)} />
          <div className="flex flex-wrap gap-3 text-sm">
            {(['python', 'sql', 'excel'] as SkillId[]).map((s) => (
              <label key={s} className="flex items-center gap-1.5">
                <input type="checkbox" checked={skills.includes(s)} onChange={(e) => setSkills(e.target.checked ? [...skills, s] : skills.filter((x) => x !== s))} /> {SKILL_NAME[s]}
              </label>
            ))}
          </div>
          <button
            className="btn-primary"
            disabled={!title.trim()}
            onClick={async () => nav(`/projects/${await createProject({ title: title.trim(), description: desc.trim(), skills, checklist: [[], [], [], []] })}`)}
          >
            Tạo project
          </button>
        </div>
      </section>
    </div>
  )
}

export function ProjectDetail() {
  const { projectId } = useParams()
  const p = useLiveQuery(() => db.projects.get(projectId ?? ''), [projectId])
  const nav = useNavigate()
  const [newItem, setNewItem] = useState('')
  if (p === undefined) return <Empty>Đang tải hoặc không tìm thấy project.</Empty>

  const save = (patch: Partial<ProjectRow>) => db.projects.update(p.id, { ...patch, updatedAt: Date.now() })
  const stage = STAGES[p.stage]
  const items = p.checklist[p.stage] ?? []
  const context = [
    `Project: ${p.title}`,
    `Kỹ năng: ${p.skills.map((s) => SKILL_NAME[s]).join(', ')}`,
    `Mô tả: ${p.description || '(chưa có)'}`,
    `Chặng hiện tại ${p.stage + 1}/4: ${stage.name}. Mục tiêu chặng: ${stage.goal}`,
    `Checklist chặng: ${items.map((c) => `${c.done ? '[x]' : '[ ]'} ${c.text}`).join('; ') || '(trống)'}`,
    `Ghi chú của người học ở chặng này: ${p.notes[p.stage] || '(trống)'}`,
  ].join('\n')

  return (
    <div>
      <nav className="mb-2 text-sm text-slate-500"><Link to="/projects" className="hover:underline">Project</Link> / {p.title}</nav>
      <PageHeader title={p.title} right={<button className="btn-ghost text-rose-600" onClick={async () => { if (confirm('Xóa project này?')) { await db.projects.delete(p.id); nav('/projects') } }}>Xóa</button>} />

      <ol className="mb-6 grid gap-2 md:grid-cols-4">
        {STAGES.map((s) => (
          <li key={s.id}>
            <button onClick={() => save({ stage: s.id })} className={`w-full rounded-xl border-2 p-3 text-left text-sm transition ${s.id === p.stage ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40' : s.id < p.stage ? 'border-emerald-300 dark:border-emerald-800' : 'border-slate-200 dark:border-slate-800'}`}>
              <span className="text-xs text-slate-500">Chặng {s.id + 1} {s.id < p.stage && '✓'}</span>
              <span className="block font-medium">{s.name}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {p.description && (
            <details className="card" open={p.stage === 0}>
              <summary className="cursor-pointer font-semibold">Đề bài</summary>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{p.description}</p>
            </details>
          )}
          <div className="card">
            <h3 className="font-semibold">Chặng {p.stage + 1}: {stage.name}</h3>
            <p className="mt-1 text-sm text-slate-500">{stage.goal}</p>
            <ul className="mt-3 space-y-1.5">
              {items.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-1" checked={c.done} onChange={() => {
                    const cl = p.checklist.map((st) => st.map((x) => ({ ...x })))
                    cl[p.stage][i].done = !c.done
                    save({ checklist: cl })
                  }} />
                  <span className={c.done ? 'text-slate-400 line-through' : ''}>{c.text}</span>
                </li>
              ))}
            </ul>
            <form className="mt-3 flex gap-2" onSubmit={(e) => {
              e.preventDefault()
              if (!newItem.trim()) return
              const cl = p.checklist.map((st) => [...st])
              while (cl.length < 4) cl.push([])
              cl[p.stage].push({ text: newItem.trim(), done: false })
              save({ checklist: cl })
              setNewItem('')
            }}>
              <input className="input" placeholder="Thêm việc cần làm..." value={newItem} onChange={(e) => setNewItem(e.target.value)} />
              <button className="btn-ghost">Thêm</button>
            </form>
            <label className="mt-4 block text-sm font-medium">Ghi chú chặng</label>
            <textarea className="input mt-1 min-h-28" placeholder="Ý tưởng, cấu trúc dữ liệu, kết quả, câu hỏi còn vướng..." value={p.notes[p.stage] ?? ''} onChange={(e) => { const n = [...p.notes]; n[p.stage] = e.target.value; save({ notes: n }) }} />
            <div className="mt-3 flex justify-between">
              <button className="btn-ghost" disabled={p.stage === 0} onClick={() => save({ stage: p.stage - 1 })}>← Chặng trước</button>
              {p.stage < 3 ? <button className="btn-primary" onClick={async () => { await save({ stage: p.stage + 1 }); await logActivity('project', p.id, `${p.title}: xong chặng ${p.stage + 1}`) }}>Hoàn thành chặng →</button> : <span className="text-sm text-emerald-600">Chặng cuối 🎯</span>}
            </div>
          </div>
        </div>
        <div className="card lg:col-span-3">
          <h3 className="font-semibold">🤖 AI Mentor hướng dẫn làm project</h3>
          <p className="mb-3 mt-1 text-sm text-slate-500">Mentor biết đề bài, chặng hiện tại, checklist và ghi chú của bạn. Mentor sẽ hỏi gợi mở và chỉ ra lỗi logic trước; nút "Xem lời giải" mở sau vài lượt trao đổi.</p>
          <MentorChat context={context} history={p.chat} onHistory={(chat) => save({ chat })} />
        </div>
      </div>
    </div>
  )
}
