import Dexie, { type EntityTable } from 'dexie'
import type { SkillId } from '../types'

export interface ProgressRow { id: string; skill: SkillId; topicId: string; kind: 'lesson' | 'exercise'; at: number }
export interface AttemptRow { id?: number; exerciseId: string; skill: SkillId; topicId: string; answer: string; correct: boolean; hintsUsed: number; at: number }
export interface TestAnswer { qid: string; given: string; correct: boolean }
export interface TestResultRow { id?: number; testId: string; title: string; skill: SkillId; score: number; total: number; answers: TestAnswer[]; at: number }
export interface FlashRow { id: string; status: 'review' | 'known'; box: number; due: string; at: number }
export type ActivityType = 'lesson' | 'exercise' | 'test' | 'flashcard' | 'project'
export interface ActivityRow { id?: number; date: string; type: ActivityType; refId: string; title: string; skill?: SkillId; at: number }
export interface DailyTimeRow { date: string; minutes: number }
export interface CheckinRow { date: string; at: number }
export interface ChatMsg { role: 'user' | 'assistant'; content: string; at: number }
export interface ProjectRow {
  id: string
  title: string
  description: string
  skills: SkillId[]
  templateId?: string
  stage: number
  checklist: { text: string; done: boolean }[][]
  notes: string[]
  chat: ChatMsg[]
  createdAt: number
  updatedAt: number
}

export const db = new Dexie('tu-hoc-data') as Dexie & {
  progress: EntityTable<ProgressRow, 'id'>
  attempts: EntityTable<AttemptRow, 'id'>
  testResults: EntityTable<TestResultRow, 'id'>
  flashcards: EntityTable<FlashRow, 'id'>
  activity: EntityTable<ActivityRow, 'id'>
  dailyTime: EntityTable<DailyTimeRow, 'date'>
  projects: EntityTable<ProjectRow, 'id'>
  checkins: EntityTable<CheckinRow, 'date'>
}

db.version(1).stores({
  progress: 'id, skill, topicId, at',
  attempts: '++id, exerciseId, skill, topicId, at',
  testResults: '++id, testId, skill, at',
  flashcards: 'id, status, due',
  activity: '++id, date, type, at',
  dailyTime: 'date',
  projects: 'id, updatedAt',
})
// v2: điểm danh thủ công (chuỗi ngày học chỉ tính theo lượt điểm danh)
db.version(2).stores({ checkins: 'date' })

/** Điểm danh hôm nay (theo giờ máy người dùng). Bấm lại trong ngày không tạo thêm lượt. */
export async function checkIn() {
  const date = dayKey()
  if (!(await db.checkins.get(date))) await db.checkins.put({ date, at: Date.now() })
}

/** Ngày theo giờ máy người dùng, dạng YYYY-MM-DD */
export function dayKey(d: Date | number = new Date()): string {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

export async function logActivity(type: ActivityType, refId: string, title: string, skill?: SkillId) {
  await db.activity.add({ date: dayKey(), type, refId, title, skill, at: Date.now() })
}

export async function markDone(id: string, skill: SkillId, topicId: string, kind: 'lesson' | 'exercise', title: string) {
  const existed = await db.progress.get(id)
  if (!existed) await db.progress.put({ id, skill, topicId, kind, at: Date.now() })
  await logActivity(kind, id, title, skill)
}

export async function addMinute() {
  const date = dayKey()
  const row = await db.dailyTime.get(date)
  await db.dailyTime.put({ date, minutes: (row?.minutes ?? 0) + 1 })
}

/** Trọng số điểm heatmap (xem tài liệu kế hoạch) */
export function dayPoints(acts: ActivityRow[], minutes: number) {
  let p = 0
  let cards = 0
  for (const a of acts) {
    if (a.type === 'test') p += 2
    else if (a.type === 'flashcard') cards++
    else p += 1
  }
  return p + Math.floor(cards / 20) + Math.floor(minutes / 15)
}

// ---------- Cài đặt (localStorage) ----------
export type AIProvider = 'gemini' | 'anthropic' | 'openai' | 'openrouter'
export interface Settings {
  theme?: 'light' | 'dark'
  dailyGoal: number // điểm hoạt động mỗi ngày
  provider: AIProvider
  apiKey: string
  model: string
}
export const DEFAULT_MODELS: Record<AIProvider, string> = {
  gemini: 'gemini-3.6-flash',
  anthropic: 'claude-haiku-5-5',
  openai: 'gpt-5-mini',
  openrouter: 'openrouter/auto',
}
const KEY = 'thd-settings'
export function getSettings(): Settings {
  const base: Settings = { dailyGoal: 3, provider: 'gemini', apiKey: '', model: DEFAULT_MODELS.gemini }
  try {
    return { ...base, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return base
  }
}
export function saveSettings(s: Partial<Settings>) {
  const next = { ...getSettings(), ...s }
  localStorage.setItem(KEY, JSON.stringify(next))
  window.dispatchEvent(new Event('thd-settings'))
  return next
}

// ---------- Sao lưu ----------
export async function exportAll() {
  const data: Record<string, unknown> = { app: 'tu-hoc-data', version: 1, exportedAt: new Date().toISOString() }
  for (const t of db.tables) data[t.name] = await t.toArray()
  const s = getSettings()
  data.settings = { ...s, apiKey: '' } // không xuất API key
  return data
}
export async function importAll(data: Record<string, unknown>) {
  if (data.app !== 'tu-hoc-data') throw new Error('File không phải bản sao lưu của app này')
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) {
      const rows = data[t.name]
      if (Array.isArray(rows)) {
        await t.clear()
        await t.bulkPut(rows)
      }
    }
  })
  if (data.settings && typeof data.settings === 'object') {
    const { apiKey: _ignored, ...rest } = data.settings as Settings
    saveSettings(rest)
  }
}
export async function wipeAll() {
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) await t.clear()
  })
}

/** Lịch sử học giả lập ~120 ngày để xem thử heatmap (đánh dấu refId bắt đầu bằng "demo:") */
export async function seedDemo() {
  const acts: ActivityRow[] = []
  const times: DailyTimeRow[] = []
  const types: ActivityType[] = ['lesson', 'exercise', 'exercise', 'exercise', 'test', 'flashcard']
  for (let i = 120; i >= 1; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const weekend = d.getDay() === 0 || d.getDay() === 6
    if (Math.random() < (weekend ? 0.45 : 0.25)) continue
    const date = dayKey(d)
    const n = 1 + Math.floor(Math.random() * (weekend ? 10 : 6))
    for (let k = 0; k < n; k++) {
      const type = types[Math.floor(Math.random() * types.length)]
      const count = type === 'flashcard' ? 20 : 1
      for (let c = 0; c < count; c++) acts.push({ date, type, refId: `demo:${type}`, title: 'Hoạt động demo', at: d.getTime() + k * 60000 })
    }
    times.push({ date, minutes: 10 + Math.floor(Math.random() * 70) })
  }
  await db.activity.bulkAdd(acts)
  for (const t of times) {
    const row = await db.dailyTime.get(t.date)
    await db.dailyTime.put({ date: t.date, minutes: (row?.minutes ?? 0) + t.minutes })
  }
}
