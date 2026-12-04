import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { exerciseKey } from '../content'
import { db, markDone } from '../lib/db'
import { evalExcel, grade, runPython, runSql, type GradeResult, type SqlResult } from '../runners'
import type { CodeExercise, Exercise, QuizExercise, SkillId, Topic } from '../types'
import { CodeBlock, CodeEditor } from './CodeEditor'
import { PythonFiles, ResultTable, SheetGrid, SqlSchema } from './DataViews'
import { Markdown } from './Markdown'
import { MentorChat } from './MentorChat'
import { QuestionView, isCorrect, answerText, type Answer } from './QuestionView'
import { LEVEL_LABEL, LEVEL_STYLE } from './ui'

export function ExerciseView({ exercise, skill, topic, index }: { exercise: Exercise; skill: SkillId; topic: Topic; index: number }) {
  const done = useLiveQuery(() => db.progress.get(exerciseKey(exercise.id)), [exercise.id])
  const [open, setOpen] = useState(false)
  return (
    <div className="card p-0">
      <button className="flex w-full items-center gap-3 px-5 py-4 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>{done ? '✓' : index}</span>
        <span className="flex-1 font-medium">{exercise.title}</span>
        {exercise.level && <span className={`chip ${LEVEL_STYLE[exercise.level]}`}>{LEVEL_LABEL[exercise.level]}</span>}
        <span className="chip bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{exercise.kind === 'quiz' ? 'Câu hỏi' : exercise.lang === 'excel' ? 'Công thức' : exercise.lang.toUpperCase()}</span>
        <span className="text-slate-400">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800">
          {exercise.kind === 'code' ? <CodeTask ex={exercise} skill={skill} topic={topic} /> : <QuizTask ex={exercise} skill={skill} topic={topic} />}
        </div>
      )}
    </div>
  )
}

function Hints({ hints, shown, setShown }: { hints: string[]; shown: number; setShown: (n: number) => void }) {
  return (
    <div className="space-y-2">
      {hints.slice(0, shown).map((h, i) => (
        <div key={i} className="rounded-lg border-l-4 border-amber-400 bg-amber-50 px-3 py-2 text-sm dark:bg-amber-950/30">
          <span className="font-semibold">Gợi ý {i + 1}: </span>
          <Markdown className="prose-sm inline">{h}</Markdown>
        </div>
      ))}
      {shown < hints.length && (
        <button className="btn-ghost" onClick={() => setShown(shown + 1)}>💡 Gợi ý {shown + 1}/{hints.length}{shown === 0 ? ' (hướng suy nghĩ)' : shown === 1 ? ' (cú pháp)' : ' (khung lời giải)'}</button>
      )}
    </div>
  )
}

async function record(ex: Exercise, skill: SkillId, topic: Topic, answer: string, correct: boolean, hintsUsed: number) {
  await db.attempts.add({ exerciseId: ex.id, skill, topicId: topic.id, answer, correct, hintsUsed, at: Date.now() })
  if (correct) await markDone(exerciseKey(ex.id), skill, topic.id, 'exercise', ex.title)
}

function CodeTask({ ex, skill, topic }: { ex: CodeExercise; skill: SkillId; topic: Topic }) {
  const draftKey = `draft:${ex.id}`
  const [code, setCode] = useState(() => localStorage.getItem(draftKey) ?? ex.starter)
  const [hints, setHints] = useState(0)
  const [status, setStatus] = useState('')
  const [output, setOutput] = useState<{ text?: string; table?: SqlResult; error?: string } | null>(null)
  const [result, setResult] = useState<GradeResult | null>(null)
  const [showSol, setShowSol] = useState(false)
  const [side, setSide] = useState<'data' | 'ai' | null>(null)
  useEffect(() => { localStorage.setItem(draftKey, code) }, [code, draftKey])

  const busy = status !== ''
  const statusText = (s: string) => setStatus(s === 'loading' ? 'Đang tải Python (lần đầu mất khoảng 10 giây)...' : s === 'running' ? 'Đang chạy...' : s)

  async function run() {
    setResult(null)
    statusText('running')
    try {
      if (ex.lang === 'python') {
        const r = await runPython(code, undefined, statusText)
        setOutput({ text: r.stdout, error: r.error ?? undefined })
      } else if (ex.lang === 'sql') {
        try { setOutput({ table: await runSql(code) }) } catch (e) { setOutput({ error: (e as Error).message }) }
      } else if (ex.check.type === 'excel') {
        const r = await evalExcel(ex.check.grid, ex.check.cell, code)
        setOutput(r.error ? { error: r.error } : { text: String(r.value) })
      }
    } finally {
      setStatus('')
    }
  }

  async function submit() {
    statusText('running')
    try {
      const r = await grade(ex, code, statusText)
      setResult(r)
      setOutput(null)
      await record(ex, skill, topic, code, r.correct, hints)
    } finally {
      setStatus('')
    }
  }

  const excelValue = ex.check.type !== 'excel' ? undefined : output?.text !== undefined ? output.text : result?.output

  return (
    <div className="space-y-4">
      <Markdown>{ex.prompt}</Markdown>

      {ex.check.type === 'excel' && <SheetGrid grid={ex.check.grid} target={ex.check.cell} value={excelValue} />}

      <div className="flex flex-wrap gap-2">
        {ex.lang !== 'excel' && <button className={`btn-ghost ${side === 'data' ? 'ring-2 ring-indigo-400' : ''}`} onClick={() => setSide(side === 'data' ? null : 'data')}>🗂 Dữ liệu mẫu</button>}
        <button className={`btn-ghost ${side === 'ai' ? 'ring-2 ring-indigo-400' : ''}`} onClick={() => setSide(side === 'ai' ? null : 'ai')}>🤖 Hỏi AI Mentor</button>
      </div>
      {side === 'data' && <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">{ex.lang === 'sql' ? <SqlSchema /> : <PythonFiles />}</div>}
      {side === 'ai' && (
        <MentorChat compact context={`Bài tập (${ex.lang}): ${ex.title}\nĐề: ${ex.prompt}\nCode hiện tại của người học:\n${code}\n${result && !result.correct ? 'Kết quả chấm gần nhất: ' + result.message : ''}`} />
      )}

      {ex.lang === 'excel' ? (
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-2 font-mono text-sm font-semibold dark:bg-slate-800">{ex.check.type === 'excel' ? ex.check.cell : ''}</span>
          <span className="font-mono text-slate-400">fx</span>
          <input className="input font-mono" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="=SUM(...)" spellCheck={false} />
        </div>
      ) : (
        <CodeEditor value={code} onChange={setCode} lang={ex.lang} onRun={run} />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-ghost" disabled={busy} onClick={run}>▶ Chạy thử</button>
        <button className="btn-primary" disabled={busy} onClick={submit}>✔ Nộp bài</button>
        <button className="btn-ghost" onClick={() => { setCode(ex.starter); setResult(null); setOutput(null) }}>↺ Làm lại</button>
        {ex.lang !== 'excel' && <span className="text-xs text-slate-400">Ctrl + Enter để chạy</span>}
        {busy && <span className="animate-pulse text-sm text-indigo-600 dark:text-indigo-300">{status}</span>}
      </div>

      {output && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Kết quả chạy thử</p>
          {output.error && <pre className="overflow-x-auto rounded-xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">{output.error}</pre>}
          {output.text !== undefined && <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3 text-sm text-slate-100">{output.text || '(không in gì)'}</pre>}
          {output.table && <ResultTable result={output.table} />}
        </div>
      )}

      {result && (
        <div className={`space-y-2 rounded-xl p-4 ${result.correct ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-rose-50 dark:bg-rose-950/40'}`}>
          <pre className={`whitespace-pre-wrap font-sans text-sm font-medium ${result.correct ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'}`}>{result.correct ? '🎉 ' : '✗ '}{result.message}</pre>
          {result.output && ex.lang === 'python' && <pre className="overflow-x-auto rounded-lg bg-slate-900 p-2 text-xs text-slate-100">{result.output}</pre>}
          {result.table && (
            <div className="grid gap-3 md:grid-cols-2">
              <div><p className="mb-1 text-xs font-semibold">Kết quả của bạn</p><ResultTable result={result.table} max={15} /></div>
              {!result.correct && result.expectedTable && <div><p className="mb-1 text-xs font-semibold">Kết quả mong đợi</p><ResultTable result={result.expectedTable} max={15} /></div>}
            </div>
          )}
        </div>
      )}

      <Hints hints={ex.hints} shown={hints} setShown={setHints} />

      {(result || showSol) ? (
        <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
          <p className="text-sm font-semibold">Lời giải tham khảo</p>
          <CodeBlock code={ex.solution} lang={ex.lang} />
          <Markdown className="prose-sm">{ex.explanation}</Markdown>
        </div>
      ) : (
        <button className="text-sm text-slate-500 underline-offset-2 hover:underline" onClick={() => setShowSol(true)}>Xem lời giải (lời giải tự mở sau khi bạn nộp bài)</button>
      )}
    </div>
  )
}

function QuizTask({ ex, skill, topic }: { ex: QuizExercise; skill: SkillId; topic: Topic }) {
  const [a, setA] = useState<Answer>()
  const [revealed, setRevealed] = useState(false)
  const [hints, setHints] = useState(0)
  return (
    <div className="space-y-4">
      <QuestionView q={ex.question} value={a} onChange={setA} reveal={revealed} />
      <div className="flex gap-2">
        {!revealed ? (
          <button className="btn-primary" onClick={async () => { setRevealed(true); await record(ex, skill, topic, answerText(ex.question, a), isCorrect(ex.question, a), hints) }}>✔ Nộp bài</button>
        ) : (
          <button className="btn-ghost" onClick={() => { setRevealed(false); setA(undefined) }}>↺ Làm lại</button>
        )}
      </div>
      {!revealed && <Hints hints={ex.hints} shown={hints} setShown={setHints} />}
    </div>
  )
}
