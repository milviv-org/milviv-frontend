import { addDays, daysBetween, type IsoDate } from './iso-date'
import { weekdayIndex } from './weekday'

/** Дни с `from` по `to` включительно. */
export interface Period {
  readonly from: IsoDate
  readonly to: IsoDate
}

/** Неделя с понедельника, куда входит дата. */
export function weekOf(date: IsoDate): Period {
  const from = addDays(date, -weekdayIndex(date))
  return { from, to: addDays(from, 6) }
}

export function monthOf(date: IsoDate): Period {
  const from = monthStart(date)
  // 31 день после первого числа — всегда следующий месяц.
  return { from, to: addDays(monthStart(addDays(from, 31)), -1) }
}

export const isWithin = ({ from, to }: Period, date: IsoDate) => from <= date && date <= to

export const lengthOf = ({ from, to }: Period): number => daysBetween(from, to) + 1

export const daysOf = (period: Period): IsoDate[] =>
  Array.from({ length: lengthOf(period) }, (_, index) => addDays(period.from, index))

const monthStart = (date: IsoDate): IsoDate => `${date.slice(0, 7)}-01`
