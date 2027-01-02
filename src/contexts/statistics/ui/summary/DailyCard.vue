<script setup lang="ts">
import { computed, ref } from 'vue'

import type { IsoDate } from '@/shared/kernel/iso-date'
import { isWithin } from '@/shared/kernel/period'
import { formatDayMonth, formatPeriod, formatShort } from '@/shared/text/dates'
import { formatNumber } from '@/shared/text/number'
import { AppSegmented } from '@/shared/ui'
import { AppBarChart } from '@/shared/ui/charts'

import { columnsOf, isByWeek, type Column } from '../../domain/chart-columns'
import type { DayTally } from '../../domain/summary'
import StatCard from '../StatCard.vue'
import { pointsText, tasksText } from '../statistics-text'

const { days, today } = defineProps<{ days: readonly DayTally[]; today: IsoDate }>()

const METRICS = [
  { value: 'completed', label: 'Выполнено' },
  { value: 'points', label: 'Баллы' },
] as const

const metric = ref<'completed' | 'points'>('completed')
const byWeek = computed(() => isByWeek(days))

const bars = computed(() =>
  columnsOf(days).map((column) => ({
    label: byWeek.value ? formatShort(column.from) : String(Number(column.from.slice(-2))),
    title: titleOf(column),
    value: column[metric.value],
    text: metric.value === 'completed' ? tasksText(column.completed) : pointsText(column.points),
    current: isWithin(column, today),
  })),
)
const titleOf = (column: Column) =>
  byWeek.value ? formatPeriod(column, today) : formatDayMonth(column.from, today)

const title = computed(
  () =>
    (metric.value === 'completed' ? 'Выполнено задач' : 'Баллы') +
    (byWeek.value ? ' по неделям' : ' по дням'),
)
/** Вместо вертикальной шкалы: по самому высокому столбцу читаются остальные. */
const scale = computed(() => {
  const max = Math.max(...bars.value.map(({ value }) => value))
  return `макс. ${formatNumber(max)} ${byWeek.value ? 'в неделю' : 'в день'}`
})
</script>

<template>
  <StatCard :title>
    <template #aside>
      <AppSegmented v-model="metric" label="Показатель" :options="METRICS" />
    </template>
    <p class="mv-stat__note">{{ scale }}</p>
    <AppBarChart class="mv-daily" :bars :label="title" />
  </StatCard>
</template>

<style>
.mv-daily {
  height: 140px;
}

@media (width >= 768px) {
  .mv-daily {
    height: 180px;
  }
}
</style>
