import { computed, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { parseIsoDate, type IsoDate } from '@/shared/kernel/iso-date'
import { isWithin } from '@/shared/kernel/period'

import { neighbour, periodOf, startDay, type CalendarView } from '../domain/period'

/** Что показывает календарь. Живёт в адресе, чтобы «Назад» возвращал на то же место. */
export function useCalendarAddress(today: Ref<IsoDate>) {
  const route = useRoute()
  const router = useRouter()

  const view = computed<CalendarView>(() => (route.query.view === 'week' ? 'week' : 'month'))
  const date = computed(() => parseIsoDate(route.query.date) ?? today.value)
  const period = computed(() => periodOf(view.value, date.value))
  /** Открытый день. В другом периоде его не бывает. */
  const day = computed(() => {
    const opened = parseIsoDate(route.query.day)
    return opened && isWithin(period.value, opened) ? opened : null
  })

  const show = (next: { view?: CalendarView; date: IsoDate }) =>
    void router.replace({
      query: {
        ...((next.view ?? view.value) === 'week' && { view: 'week' }),
        ...(next.date !== today.value && { date: next.date }),
      },
    })

  return {
    view,
    date,
    period,
    day,
    showView: (next: CalendarView) =>
      show({ view: next, date: day.value ?? startDay(period.value, today.value) }),
    showDate: (next: IsoDate) => show({ date: next }),
    step: (step: 1 | -1) =>
      show({ date: startDay(neighbour(view.value, date.value, step), today.value) }),
    /** Отдельный шаг в истории: на телефоне «Назад» закрывает панель дня. */
    openDay: (next: IsoDate) =>
      void router[day.value ? 'replace' : 'push']({ query: { ...route.query, day: next } }),
    closeDay: () => void router.replace({ query: { ...route.query, day: undefined } }),
  }
}
