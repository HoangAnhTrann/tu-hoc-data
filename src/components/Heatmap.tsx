import { useMemo, useState } from 'react'
import { dayKey } from '../lib/db'

export interface DayStat { date: string; points: number; lessons: number; exercises: number; tests: number; cards: number; minutes: number }

const LEVEL_BG = [
  'bg-slate-200 dark:bg-slate-800',
  'bg-indigo-200 dark:bg-indigo-900',
  'bg-indigo-400 dark:bg-indigo-700',
  'bg-indigo-600 dark:bg-indigo-500',
  'bg-indigo-800 dark:bg-indigo-300',
]
const MONTHS = ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12']
const DOW = ['T2', '', 'T4', '', 'T6', '', 'CN']

export function level(points: number) {
  if (points <= 0) return 0
  if (points <= 2) return 1
  if (points <= 5) return 2
  if (points <= 9) return 3
  return 4
}

export function describe(s?: DayStat) {
  if (!s || s.points === 0) return 'Không có hoạt động'
  const parts = [
    s.lessons && `${s.lessons} bài giảng`,
    s.exercises && `${s.exercises} bài tập`,
    s.tests && `${s.tests} bài test`,
    s.cards && `${s.cards} thẻ flashcard`,
    s.minutes && `${s.minutes} phút học`,
  ].filter(Boolean)
  return parts.join(' · ')
}

/** Bản đồ nhiệt kiểu GitHub: 53 tuần gần nhất, cột = tuần (bắt đầu Thứ Hai), hàng = ngày trong tuần */
export function Heatmap({ stats, selected, onSelect, weeks = 53 }: { stats: Map<string, DayStat>; selected?: string; onSelect: (d: string) => void; weeks?: number }) {
  const [hover, setHover] = useState<{ date: string; x: number; y: number } | null>(null)
  const columns = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dow = (today.getDay() + 6) % 7 // 0 = Thứ Hai
    const start = new Date(today)
    start.setDate(today.getDate() - dow - (weeks - 1) * 7)
    const cols: { date: string; future: boolean; month: number; day: number }[][] = []
    for (let w = 0; w < weeks; w++) {
      const col = []
      for (let d = 0; d < 7; d++) {
        const x = new Date(start)
        x.setDate(start.getDate() + w * 7 + d)
        col.push({ date: dayKey(x), future: x > today, month: x.getMonth(), day: x.getDate() })
      }
      cols.push(col)
    }
    return cols
  }, [weeks])

  const total = [...stats.values()].filter((s) => s.points > 0).length

  return (
    <div className="relative">
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-1">
          <div className="mr-1 flex flex-col gap-[3px] pt-5 text-[10px] text-slate-400">
            {DOW.map((d, i) => <div key={i} className="h-3 leading-3">{d}</div>)}
          </div>
          {columns.map((col, i) => (
            <div key={i} className="flex flex-col gap-[3px]">
              <div className="h-4 text-[10px] text-slate-400">{col[0].day <= 7 ? MONTHS[col[0].month] : ''}</div>
              {col.map((c) => {
                const s = stats.get(c.date)
                return (
                  <button
                    key={c.date}
                    disabled={c.future}
                    aria-label={`${c.date}: ${describe(s)}`}
                    onClick={() => onSelect(c.date)}
                    onMouseEnter={(e) => {
                      const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
                      const p = (e.currentTarget.closest('.relative') as HTMLElement).getBoundingClientRect()
                      setHover({ date: c.date, x: r.left - p.left, y: r.top - p.top })
                    }}
                    onMouseLeave={() => setHover(null)}
                    className={`h-3 w-3 rounded-[3px] ${c.future ? 'invisible' : LEVEL_BG[level(s?.points ?? 0)]} ${selected === c.date ? 'ring-2 ring-amber-500 ring-offset-1 dark:ring-offset-slate-900' : ''}`}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
      {hover && (
        <div className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg" style={{ left: hover.x + 6, top: hover.y - 6 }}>
          <div className="font-semibold">{new Date(hover.date + 'T00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' })}</div>
          <div>{describe(stats.get(hover.date))}{stats.get(hover.date)?.points ? ` · ${stats.get(hover.date)!.points} điểm` : ''}</div>
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>{total} ngày có học trong 12 tháng qua</span>
        <span className="flex items-center gap-1">Ít {LEVEL_BG.map((c, i) => <span key={i} className={`h-3 w-3 rounded-[3px] ${c}`} />)} Nhiều</span>
      </div>
    </div>
  )
}
