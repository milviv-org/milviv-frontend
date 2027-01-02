import { computed, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { addDays, parseIsoDate, type IsoDate } from '@/shared/kernel/iso-date'
import { monthOf, weekOf, type Period } from '@/shared/kernel/period'

export type PeriodKind = 'week' | 'month' | 'custom'

/** За какой период статистика. Живёт в адресе: его можно обновить и сохранить в закладки. */
export function useStatisticsAddress(today: Ref<IsoDate>) {
  const route = useRoute()
  const router = useRouter()

  const custom = computed<Period | null>(() => {
    const from = parseIsoDate(route.query.from)
    const to = parseIsoDate(route.query.to)
    return from && to && from <= to ? { from, to } : null
  })
  const kind = computed<PeriodKind>(() => {
    if (custom.value) return 'custom'
    return route.query.period === 'week' ? 'week' : 'month'
  })
  const period = computed(
    () => custom.value ?? (kind.value === 'week' ? weekOf : monthOf)(today.value),
  )

  const showPeriod = ({ from, to }: Period) => void router.replace({ query: { from, to } })

  function showKind(next: PeriodKind) {
    if (next !== 'custom') {
      void router.replace({ query: next === 'week' ? { period: 'week' } : {} })
      return
    }
    // Начинаем с того, что уже на экране, но без дней, которые ещё не наступили.
    const { from, to } = period.value
    showPeriod({ from, to: to > today.value ? today.value : to })
  }

  return {
    kind,
    period,
    showKind,
    showPeriod,
    /** Месяц, где задачи вероятнее найдутся, если в этом периоде пусто. */
    fallback: computed(() => {
      const current = monthOf(today.value)
      return kind.value === 'month' ? monthOf(addDays(current.from, -1)) : current
    }),
  }
}
