import type { CodeExercise, QuizExercise, Question, Flashcard } from '../types'

const lessons = import.meta.glob('./lessons/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

/** Đọc bài giảng markdown theo đường dẫn "skill/topicId" */
export function lesson(path: string): string {
  return lessons[`./lessons/${path}.md`] ?? '_Bài giảng đang được biên soạn._'
}

export const code = (o: Omit<CodeExercise, 'kind'>): CodeExercise => ({ kind: 'code', ...o })
export const quiz = (o: Omit<QuizExercise, 'kind'>): QuizExercise => ({ kind: 'quiz', ...o })
export const q = (o: Question): Question => o
export const cards = (prefix: string, list: [string, string, Flashcard['tag']?][]): Flashcard[] =>
  list.map(([front, back, tag], i) => ({ id: `${prefix}-fc${i + 1}`, front, back, tag }))
