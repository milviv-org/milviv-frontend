<script setup lang="ts">
import { computed } from 'vue'

import { percentOf, type Summary } from '../../domain/summary'
import StatBar from '../StatBar.vue'
import StatCard from '../StatCard.vue'

const { plan, total } = defineProps<{ plan: Summary['plan']; total: number }>()

const rows = computed(
  () =>
    [
      { label: 'В плановый день', value: plan.onPlannedDay, tone: 'success' },
      { label: 'Раньше плана', value: plan.earlier, tone: 'accent' },
      { label: 'Позже плана', value: plan.later, tone: 'warning' },
      { label: 'Без плана', value: plan.unplanned, tone: 'neutral' },
    ] as const,
)
const max = computed(() => Math.max(...rows.value.map(({ value }) => value)))
</script>

<template>
  <StatCard
    title="План и факт"
    note="День выполнения против планового. «Без плана» — у задачи не было разового плана."
  >
    <ul class="mv-stat-bars">
      <StatBar v-for="{ label, value, tone } in rows" :key="label" :value :max :tone>
        <template #label>{{ label }}</template>
        <strong>{{ value }}</strong> <span class="mv-muted">{{ percentOf(value, total) }}%</span>
      </StatBar>
    </ul>
  </StatCard>
</template>
