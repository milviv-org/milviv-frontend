<script setup lang="ts">
import { computed } from 'vue'
import IconChart from '~icons/lucide/chart-column'
import IconGem from '~icons/lucide/gem'

import type { IsoDate } from '@/shared/kernel/iso-date'
import type { Period } from '@/shared/kernel/period'
import { formatMonth } from '@/shared/text/dates'
import { AppButton, AppEmptyState, AppLoadError } from '@/shared/ui'

import { averagePerDay } from '../../domain/summary'
import StatNumber from '../StatNumber.vue'
import { useStatistics } from '../statistics-injection'
import { formatDecimal, wordOf } from '../statistics-text'
import { useStatisticsLoad } from '../use-statistics-load'
import DailyCard from './DailyCard.vue'
import DeadlinesCard from './DeadlinesCard.vue'
import DifficultyCard from './DifficultyCard.vue'
import PlanCard from './PlanCard.vue'
import ReschedulesCard from './ReschedulesCard.vue'
import SummarySkeleton from './SummarySkeleton.vue'
import WeekdaysCard from './WeekdaysCard.vue'

/** Что сделано за период. */
const { period, today } = defineProps<{
  period: Period
  today: IsoDate
  /** Месяц, который предложить, если в этом периоде пусто. */
  fallback: Period
}>()
const emit = defineEmits<{ showFallback: [] }>()

const { summary } = useStatistics()
const { data, error, isLoading, reload } = useStatisticsLoad(() => period, summary.read, [
  'workChanged',
])

const completedText = computed(() => {
  if (!data.value) return ''
  const word = wordOf(data.value.total.completed, [
    'задача выполнена',
    'задачи выполнено',
    'задач выполнено',
  ])
  return `${word} · в среднем ${formatDecimal(averagePerDay(data.value, today))} в день`
})
</script>

<template>
  <AppLoadError v-if="error" :error @retry="reload" />
  <SummarySkeleton v-else-if="!data" />
  <AppEmptyState
    v-else-if="!data.total.completed"
    title="За этот период нет выполненных задач"
    text="Выберите другой период или выполните задачу — графики появятся сразу."
  >
    <template #icon><IconChart /></template>
    <AppButton @click="emit('showFallback')">
      Показать {{ formatMonth(fallback.from).toLowerCase() }}
    </AppButton>
  </AppEmptyState>
  <div v-else class="mv-summary" :aria-busy="isLoading">
    <div class="mv-summary__row">
      <section class="mv-stat" aria-label="Выполнено задач">
        <StatNumber :value="data.total.completed" :text="completedText" />
      </section>
      <section class="mv-stat" aria-label="Заработано баллов">
        <StatNumber
          :value="data.total.points"
          :text="
            wordOf(data.total.points, ['балл заработан', 'балла заработано', 'баллов заработано'])
          "
          plus
        >
          <IconGem />
        </StatNumber>
      </section>
    </div>
    <DailyCard :days="data.byDay" :today />
    <div class="mv-summary__row">
      <DifficultyCard :by-difficulty="data.byDifficulty" />
      <DeadlinesCard :deadlines="data.deadlines" :total="data.total.completed" />
    </div>
    <div class="mv-summary__row" data-columns="3">
      <PlanCard :plan="data.plan" :total="data.total.completed" />
      <ReschedulesCard :reschedules="data.reschedules" />
      <WeekdaysCard :by-weekday="data.byWeekday" />
    </div>
  </div>
</template>

<style>
.mv-summary,
.mv-summary__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}

/* Прежний период ждёт новый. Задержка — чтобы быстрый ответ не мигал. */
.mv-summary[aria-busy='true'] {
  opacity: 0.6;
  transition: opacity var(--duration-base) var(--ease-standard) 200ms;
}

@media (width >= 768px) {
  .mv-summary,
  .mv-summary__row {
    gap: var(--space-4);
  }

  .mv-summary__row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Третья карточка на планшете остаётся в ряду одна. */
@media (768px <= width < 1280px) {
  .mv-summary__row[data-columns='3'] > :last-child {
    grid-column: 1 / -1;
  }
}

@media (width >= 1280px) {
  .mv-summary__row[data-columns='3'] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
