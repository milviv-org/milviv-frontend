<script setup lang="ts">
import { useNow } from '@vueuse/core'
import { computed } from 'vue'

import { todayUtc } from '@/shared/kernel/iso-date'
import { formatMonth, formatPeriod } from '@/shared/text/dates'
import { AppPage, AppPeriodPicker, AppSegmented } from '@/shared/ui'

import { findPeriodProblem } from '../domain/period-problem'
import GoalsCard from './progress/GoalsCard.vue'
import ProjectsCard from './progress/ProjectsCard.vue'
import { useStatisticsAddress } from './statistics-address'
import SummaryView from './summary/SummaryView.vue'

const KINDS = [
  { value: 'week', label: 'Неделя' },
  { value: 'month', label: 'Месяц' },
  { value: 'custom', label: 'Свой период' },
] as const

const now = useNow({ interval: 60_000 })
const today = computed(() => todayUtc(now.value))

const { kind, period, fallback, showKind, showPeriod } = useStatisticsAddress(today)
const problem = computed(() => findPeriodProblem(period.value))
const periodName = computed(() =>
  kind.value === 'month' ? formatMonth(period.value.from) : formatPeriod(period.value, today.value),
)
</script>

<template>
  <AppPage title="Статистика" wide>
    <div class="mv-statistics">
      <div class="mv-statistics__bar">
        <AppSegmented
          label="Период"
          :options="KINDS"
          :model-value="kind"
          @update:model-value="showKind"
        />
        <AppPeriodPicker
          v-if="kind === 'custom'"
          label="Период"
          :model-value="period"
          :max="today"
          v-bind="problem && { error: problem }"
          @update:model-value="showPeriod"
        />
        <p v-else class="mv-stat__note" aria-live="polite">{{ periodName }}</p>
      </div>
      <SummaryView
        v-if="!problem"
        :period
        :today
        :fallback
        @show-fallback="kind === 'month' ? showPeriod(fallback) : showKind('month')"
      />
      <div class="mv-summary__row">
        <ProjectsCard />
        <GoalsCard />
      </div>
    </div>
  </AppPage>
</template>

<style>
.mv-statistics {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.mv-statistics__bar {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.mv-statistics .mv-summary__row {
  align-items: start;
}

.mv-summary > .mv-summary__row {
  align-items: stretch;
}

@media (width < 768px) {
  .mv-statistics__bar .mv-segmented__item {
    flex: 1;
    height: 38px;
  }
}

@media (width >= 768px) {
  .mv-statistics {
    gap: var(--space-4);
  }

  .mv-statistics__bar {
    flex-flow: row wrap;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
