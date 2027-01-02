import type { Period } from '@/shared/kernel/period'
import { weekOf } from '@/shared/kernel/period'

import type { DayTally, Tally } from './summary'

/** Столько столбцов ещё различимы на телефоне. */
const MAX_COLUMNS = 62

/** Столбец графика: день или, в длинном периоде, неделя. */
export type Column = Period & Tally

export const isByWeek = (days: readonly DayTally[]): boolean => days.length > MAX_COLUMNS

export function columnsOf(days: readonly DayTally[]): readonly Column[] {
  if (!isByWeek(days)) return days.map(({ date, ...tally }) => ({ from: date, to: date, ...tally }))

  const weeks = new Map<string, Column>()
  for (const { date, completed, points } of days) {
    const key = weekOf(date).from
    const week = weeks.get(key) ?? { from: date, to: date, completed: 0, points: 0 }
    weeks.set(key, {
      from: week.from,
      to: date,
      completed: week.completed + completed,
      points: week.points + points,
    })
  }
  return [...weeks.values()]
}
