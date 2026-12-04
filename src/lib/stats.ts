import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { SKILLS, exerciseKey, lessonKey, progressItems } from '../content'
import type { DayStat } from '../components/Heatmap'
import { db, dayKey, dayPoints, getSettings, type Settings } from './db'

export function useDayStats() {
  return useLiveQuery(async () => {
    const [acts, times] = await Promise.all([db.activity.toArray(), db.dailyTime.toArray()])
    const map = new Map<string, DayStat>()
    const get = (d: string) => {
      let s = map.get(d)
      if (!s) { s = { date: d, points: 0, lessons: 0, exercises: 0, tests: 0, cards: 0, minutes: 0 }; map.set(d, s) }
      return s
    }
    const byDay = new Map<string, typeof acts>()
    for (const a of acts) {
      const s = get(a.date)
      if (a.type === 'lesson') s.lessons++
      else if (a.type === 'exercise') s.exercises++
      else if (a.type === 'test') s.tests++
      else if (a.type === 'flashcard') s.cards++
      byDay.set(a.date, [...(byDay.get(a.date) ?? []), a])
    }
    for (const t of times) get(t.date).minutes = t.minutes
    for (const s of map.values()) s.points = dayPoints(byDay.get(s.date) ?? [], s.minutes)
    return map
  }, [], new Map<string, DayStat>())
}

/**
 * Chuỗi điểm danh liên tiếp. Nếu hôm nay chưa điểm danh, chuỗi vẫn giữ (tính đến hôm qua)
 * để người học còn cơ hội điểm danh trong ngày; bỏ lỡ trọn một ngày thì chuỗi về 0.
 */
export function useCheckins() {
  return useLiveQuery(async () => {
    const dates = new Set((await db.checkins.toArray()).map((c) => c.date))
    const today = dayKey()
    const d = new Date()
    if (!dates.has(today)) d.setDate(d.getDate() - 1)
    let streak = 0
    while (dates.has(dayKey(d))) {
      streak++
      d.setDate(d.getDate() - 1)
    }
    // chuỗi dài nhất
    const sorted = [...dates].sort()
    let best = 0
    let run = 0
    let prev = ''
    for (const x of sorted) {
      const p = new Date(x + 'T00:00')
      p.setDate(p.getDate() - 1)
      run = prev === dayKey(p) ? run + 1 : 1
      best = Math.max(best, run)
      prev = x
    }
    return { today: dates.has(today), streak, best, total: dates.size }
  }, [], { today: false, streak: 0, best: 0, total: 0 })
}

export function useProgress() {
  return useLiveQuery(async () => {
    const done = new Set((await db.progress.toArray()).map((p) => p.id))
    const bySkill = Object.fromEntries(
      SKILLS.map((s) => {
        const items = progressItems(s)
        return [s.id, { done: items.filter((i) => done.has(i)).length, total: items.length }]
      }),
    ) as Record<string, { done: number; total: number }>
    return { done, bySkill }
  }, [], { done: new Set<string>(), bySkill: {} as Record<string, { done: number; total: number }> })
}

/** Mục tiếp theo nên học: bài đầu tiên chưa hoàn thành, ưu tiên kỹ năng vừa học gần nhất */
export function useNextStep() {
  return useLiveQuery(async () => {
    const done = new Set((await db.progress.toArray()).map((p) => p.id))
    const last = await db.progress.orderBy('at').last()
    const order = last ? [...SKILLS].sort((a) => (a.id === last.skill ? -1 : 0)) : SKILLS
    for (const s of order)
      for (const m of s.modules)
        for (const t of m.topics) {
          if (!done.has(lessonKey(t.id))) return { skill: s, topic: t, label: `Bài giảng: ${t.title}`, tab: 'lesson' }
          const ex = [...t.focus, ...t.practice].find((e) => !done.has(exerciseKey(e.id)))
          if (ex) return { skill: s, topic: t, label: `Bài tập: ${ex.title}`, tab: t.focus.includes(ex) ? 'focus' : 'practice' }
        }
    return null
  }, [])
}

export function useSettings(): Settings {
  const [s, setS] = useState(getSettings)
  useEffect(() => {
    const h = () => setS(getSettings())
    window.addEventListener('thd-settings', h)
    return () => window.removeEventListener('thd-settings', h)
  }, [])
  return s
}
