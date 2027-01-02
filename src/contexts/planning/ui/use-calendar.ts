import { computed } from 'vue'

import type { IsoDate } from '@/shared/kernel/iso-date'
import { daysOf, type Period } from '@/shared/kernel/period'

import { emptyDay } from '../domain/calendar'
import { usePlanning } from './planning-injection'
import { usePlanningLoad } from './use-planning-load'

/** Дни периода. Сетка видна сразу: пока данные грузятся, дни пустые. */
export function useCalendar(period: () => Period) {
  const { calendar } = usePlanning()
  const { data, error, isLoading, reload } = usePlanningLoad(period, calendar.days, [
    'plansChanged',
    'workChanged',
  ])

  const loaded = computed(() => new Map(data.value?.map((day) => [day.date, day])))
  const days = computed(() =>
    daysOf(period()).map((date) => loaded.value.get(date) ?? emptyDay(date)),
  )
  /** Данных об этом дне ещё нет: «ничего не запланировано» было бы неправдой. */
  const isUnknown = (date: IsoDate) => !loaded.value.has(date)

  return { days, isUnknown, error, isLoading, reload }
}
