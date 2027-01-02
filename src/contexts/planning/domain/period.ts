import { addDays, daysBetween, type IsoDate } from '@/shared/kernel/iso-date'

import { weekdayIndex } from './weekday'

export type CalendarView = 'month' | 'week'

/** Дни с `from` по `to` включительно. */
export interface Period {
  readonly from: IsoDate
  readonly to: IsoDate
}

/** Месяц или неделя, куда входит дата. */
export function periodOf(view: CalendarView, date: IsoDate): Period {
  if (view === 'week') {
    const from = addDays(date, -weekdayIndex(date))
    return { from, to: addDays(from, 6) }
  }
  const from = monthStart(date)
  return { from, to: addDays(nextMonth(from), -1) }
}

export const isWithin = ({ from, to }: Period, date: IsoDate) => from <= date && date <= to

export function daysOf({ from, to }: Period): IsoDate[] {
  return Array.from({ length: daysBetween(from, to) + 1 }, (_, index) => addDays(from, index))
}

/** Тот же месяц, дополненный до целых недель. */
export function fullWeeks({ from, to }: Period): Period {
  return { from: periodOf('week', from).from, to: periodOf('week', to).to }
}

/** Следующий или предыдущий месяц либо неделя. */
export function neighbour(view: CalendarView, date: IsoDate, step: 1 | -1): Period {
  const { from, to } = periodOf(view, date)
  return periodOf(view, addDays(step === 1 ? to : from, step))
}

/** День, с которого начать просмотр периода: сегодняшний, если он там есть, иначе первый. */
export const startDay = (period: Period, today: IsoDate): IsoDate =>
  isWithin(period, today) ? today : period.from

const monthStart = (date: IsoDate): IsoDate => `${date.slice(0, 7)}-01`
/** 31 день после первого числа — всегда следующий месяц. */
const nextMonth = (from: IsoDate): IsoDate => monthStart(addDays(from, 31))
