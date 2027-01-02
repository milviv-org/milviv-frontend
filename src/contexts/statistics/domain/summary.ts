import type { Difficulty } from '@/shared/kernel/difficulty'
import type { IsoDate } from '@/shared/kernel/iso-date'
import { WEEKDAYS, type Weekday } from '@/shared/kernel/weekday'

export interface Tally {
  readonly completed: number
  readonly points: number
}

export interface DayTally extends Tally {
  readonly date: IsoDate
}

/** Что сделано за период. Считается по истории: правка и удаление задачи итог не меняют. */
export interface Summary {
  readonly total: Tally
  readonly byDifficulty: Readonly<Record<Difficulty, Tally>>
  readonly deadlines: {
    readonly onTime: number
    readonly late: number
    readonly withoutDeadline: number
  }
  /** День выполнения против последнего разового плана задачи. */
  readonly plan: {
    readonly onPlannedDay: number
    readonly earlier: number
    readonly later: number
    readonly unplanned: number
  }
  /** Переносы плановой даты: сколько раз и у скольких задач. */
  readonly reschedules: { readonly count: number; readonly tasks: number }
  /** Каждый день периода, даже пустой. */
  readonly byDay: readonly DayTally[]
  readonly byWeekday: Readonly<Record<Weekday, Tally>>
}

/** Доля в целых процентах. */
export const percentOf = (part: number, total: number): number =>
  total ? Math.round((part / total) * 100) : 0

/** Сколько задач выполняли за день. Дни, которые ещё не наступили, не считаются. */
export function averagePerDay({ total, byDay }: Summary, today: IsoDate): number {
  const passed = byDay.filter(({ date }) => date <= today).length
  return passed ? total.completed / passed : 0
}

/** День недели, в который задач выполнено больше всего. `null` — таких дней несколько. */
export function busiestWeekday(byWeekday: Summary['byWeekday']): Weekday | null {
  const most = Math.max(...WEEKDAYS.map((day) => byWeekday[day].completed))
  const busiest = WEEKDAYS.filter((day) => byWeekday[day].completed === most)
  return most > 0 && busiest.length === 1 ? (busiest[0] ?? null) : null
}
