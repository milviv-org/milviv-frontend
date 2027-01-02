import { addDays, type IsoDate } from '@/shared/kernel/iso-date'
import { isWithin, monthOf, weekOf, type Period } from '@/shared/kernel/period'

export type CalendarView = 'month' | 'week'

/** Месяц или неделя, куда входит дата. */
export const periodOf = (view: CalendarView, date: IsoDate): Period =>
  view === 'week' ? weekOf(date) : monthOf(date)

/** Тот же месяц, дополненный до целых недель. */
export const fullWeeks = ({ from, to }: Period): Period => ({
  from: weekOf(from).from,
  to: weekOf(to).to,
})

/** Следующий или предыдущий месяц либо неделя. */
export function neighbour(view: CalendarView, date: IsoDate, step: 1 | -1): Period {
  const { from, to } = periodOf(view, date)
  return periodOf(view, addDays(step === 1 ? to : from, step))
}

/** День, с которого начать просмотр периода: сегодняшний, если он там есть, иначе первый. */
export const startDay = (period: Period, today: IsoDate): IsoDate =>
  isWithin(period, today) ? today : period.from
