import type { Exercise, Flashcard, Question, Skill, SkillId, Topic } from '../types'
import { python } from './python'
import { sql } from './sql'
import { excel } from './excel'

export const SKILLS: Skill[] = [python, sql, excel]
export const skillById = (id: string) => SKILLS.find((s) => s.id === id)

export interface TopicRef { skill: Skill; moduleTitle: string; topic: Topic }
export const ALL_TOPICS: TopicRef[] = SKILLS.flatMap((skill) =>
  skill.modules.flatMap((m) => m.topics.map((topic) => ({ skill, moduleTitle: m.title, topic }))),
)
export const topicById = (id: string) => ALL_TOPICS.find((t) => t.topic.id === id)

export interface ExerciseRef { skill: Skill; topic: Topic; exercise: Exercise; group: 'focus' | 'practice' }
export const ALL_EXERCISES: ExerciseRef[] = ALL_TOPICS.flatMap(({ skill, topic }) => [
  ...topic.focus.map((exercise) => ({ skill, topic, exercise, group: 'focus' as const })),
  ...topic.practice.map((exercise) => ({ skill, topic, exercise, group: 'practice' as const })),
])

export interface CardRef { skill: SkillId; topicId: string; topicTitle: string; card: Flashcard }
export const ALL_CARDS: CardRef[] = ALL_TOPICS.flatMap(({ skill, topic }) =>
  topic.flashcards.map((card) => ({ skill: skill.id, topicId: topic.id, topicTitle: topic.title, card })),
)

/** Id tiến độ: bài giảng và từng bài tập */
export const lessonKey = (topicId: string) => `lesson:${topicId}`
export const exerciseKey = (exId: string) => `ex:${exId}`

/** Các mục được tính vào thanh tiến độ của kỹ năng */
export function progressItems(skill: Skill): string[] {
  return skill.modules.flatMap((m) =>
    m.topics.flatMap((t) => [lessonKey(t.id), ...t.focus.map((e) => exerciseKey(e.id)), ...t.practice.map((e) => exerciseKey(e.id))]),
  )
}

export interface TestDef { id: string; title: string; skill: SkillId; questions: Question[]; topicId?: string }
export function topicTest(ref: TopicRef): TestDef {
  return { id: `test:${ref.topic.id}`, title: `Test: ${ref.topic.title}`, skill: ref.skill.id, questions: ref.topic.test, topicId: ref.topic.id }
}
/** Test tổng hợp kỹ năng: lấy toàn bộ câu hỏi các chủ đề */
export function skillTest(skill: Skill): TestDef {
  return {
    id: `test:skill:${skill.id}`,
    title: `Test tổng hợp ${skill.name}`,
    skill: skill.id,
    questions: skill.modules.flatMap((m) => m.topics.flatMap((t) => t.test)),
  }
}
export function testById(id: string): TestDef | undefined {
  if (id.startsWith('test:skill:')) {
    const s = skillById(id.slice('test:skill:'.length))
    return s ? skillTest(s) : undefined
  }
  const t = topicById(id.slice('test:'.length))
  return t ? topicTest(t) : undefined
}
export const questionById = (qid: string) => {
  for (const t of ALL_TOPICS) {
    const q = t.topic.test.find((x) => x.id === qid)
    if (q) return { ref: t, question: q }
  }
  return undefined
}
