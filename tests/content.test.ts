import { describe, it, expect } from 'vitest'
import { writeFileSync } from 'node:fs'
import { ALL_EXERCISES, ALL_TOPICS } from '../src/content'
import { grade, evalExcel, runSql } from '../src/runners'
import type { CodeExercise } from '../src/types'

const code = ALL_EXERCISES.map((e) => e.exercise).filter((e): e is CodeExercise => e.kind === 'code')

describe('nội dung', () => {
  it('id không trùng', () => {
    const ids = [...ALL_TOPICS.flatMap((t) => [t.topic.id, ...t.topic.focus.map((e) => e.id), ...t.topic.practice.map((e) => e.id), ...t.topic.test.map((q) => q.id), ...t.topic.flashcards.map((c) => c.id)])]
    expect(ids.length).toBe(new Set(ids).size)
  })
  it('mỗi chủ đề đủ thành phần', () => {
    for (const { topic } of ALL_TOPICS) {
      expect(topic.focus.length, topic.id).toBeGreaterThanOrEqual(2)
      expect(topic.practice.length, topic.id).toBeGreaterThanOrEqual(3)
      expect(topic.test.length, topic.id).toBeGreaterThanOrEqual(4)
      expect(topic.flashcards.length, topic.id).toBeGreaterThanOrEqual(4)
      expect(topic.lesson, topic.id).not.toContain('đang được biên soạn')
    }
  })
  for (const ex of code.filter((e) => e.lang === 'sql')) {
    it(`SQL ${ex.id}`, async () => {
      const r = await runSql(ex.solution)
      const g = await grade(ex, ex.solution)
      expect(g.correct).toBe(true)
      console.log(ex.id, r.columns.join('|'), JSON.stringify(r.values).slice(0, 300))
    })
  }
  for (const ex of code.filter((e) => e.lang === 'excel')) {
    it(`Excel ${ex.id}`, async () => {
      if (ex.check.type !== 'excel') throw new Error('bad check')
      const r = await evalExcel(ex.check.grid, ex.check.cell, ex.solution)
      expect(r.error, ex.solution).toBeNull()
      console.log(ex.id, JSON.stringify(r.value))
      expect((await grade(ex, ex.solution)).correct).toBe(true)
    })
  }
  it('xuất bài Python để kiểm tra bằng python3', () => {
    writeFileSync('/tmp/py-exercises.json', JSON.stringify(code.filter((e) => e.lang === 'python')))
  })
})
