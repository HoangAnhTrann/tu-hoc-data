export type SkillId = 'python' | 'sql' | 'excel'
export type Level = 'easy' | 'medium' | 'hard'

/** Cách chấm một bài thực hành có chạy code */
export type Check =
  | { type: 'python-output'; expected: string } // so stdout (bỏ khoảng trắng 2 đầu)
  | { type: 'python-tests'; tests: string } // chạy assert sau code người học
  | { type: 'sql'; orderMatters?: boolean } // so tập kết quả với lời giải
  | { type: 'excel'; cell: string; grid: (string | number | null)[][] } // so giá trị ô

export interface CodeExercise {
  id: string
  kind: 'code'
  lang: 'python' | 'sql' | 'excel'
  title: string
  level?: Level
  prompt: string
  starter: string
  hints: string[] // 3 nấc
  solution: string
  explanation: string
  check: Check
}

export interface Question {
  id: string
  type: 'single' | 'multi' | 'output' | 'fill' | 'order'
  prompt: string
  code?: string
  codeLang?: string
  options?: string[] // single/multi/output; order: các dòng theo đúng thứ tự
  answer?: number | number[] // chỉ số đáp án đúng
  accept?: string[] // fill: các đáp án chấp nhận (không phân biệt hoa thường, bỏ khoảng trắng thừa)
  explanation: string
}

/** Bài tập dạng câu hỏi (dùng cho VBA và đọc hiểu) */
export interface QuizExercise {
  id: string
  kind: 'quiz'
  title: string
  level?: Level
  hints: string[]
  question: Question
}

export type Exercise = CodeExercise | QuizExercise

export interface Flashcard {
  id: string
  front: string
  back: string
  tag?: 'concept' | 'syntax' | 'trap'
}

export interface Topic {
  id: string
  title: string
  summary: string
  lesson: string // markdown
  focus: Exercise[] // bài tập trọng tâm
  practice: Exercise[] // bài tự rèn luyện
  test: Question[]
  flashcards: Flashcard[]
}

export interface Module {
  id: string
  title: string
  topics: Topic[] // rỗng = đang biên soạn
}

export interface Skill {
  id: SkillId
  name: string
  tagline: string
  color: string // tailwind color name
  modules: Module[]
}

export interface ProjectTemplate {
  id: string
  title: string
  skills: SkillId[]
  level: Level
  description: string
  dataset: string
  deliverables: string[]
  stages: string[][] // checklist gợi ý cho 4 chặng
  source?: { label: string; url: string }
}
