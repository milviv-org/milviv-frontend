<script setup lang="ts">
import { computed } from 'vue'

import { AppRingChart } from '@/shared/ui/charts'

import { percentOf, type Summary } from '../../domain/summary'
import StatCard from '../StatCard.vue'

const { deadlines, total } = defineProps<{ deadlines: Summary['deadlines']; total: number }>()

const segments = computed(
  () =>
    [
      { label: 'Вовремя', value: deadlines.onTime, tone: 'success' },
      { label: 'С опозданием', value: deadlines.late, tone: 'warning' },
      { label: 'Без срока', value: deadlines.withoutDeadline, tone: 'neutral' },
    ] as const,
)
</script>

<template>
  <StatCard title="Сроки">
    <div class="mv-deadlines">
      <AppRingChart :segments>
        <span class="mv-deadlines__main">{{ percentOf(deadlines.onTime, total) }}%</span>
        <span class="mv-stat__note">вовремя</span>
      </AppRingChart>
      <ul class="mv-deadlines__legend">
        <li
          v-for="{ label, value, tone } in segments"
          :key="label"
          class="mv-deadline"
          :data-tone="tone"
        >
          {{ label }}
          <strong>{{ value }}</strong>
          <span class="mv-muted">{{ percentOf(value, total) }}%</span>
        </li>
      </ul>
    </div>
  </StatCard>
</template>

<style>
.mv-deadlines {
  display: flex;
  align-items: center;
  gap: var(--space-5);
}

.mv-deadlines__main {
  font: 700 22px/28px var(--font-sans);
  font-variant-numeric: tabular-nums;
}

.mv-deadlines__legend {
  display: grid;
  flex: 1;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.mv-deadline {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: center;
  font: var(--font-small);
  font-variant-numeric: tabular-nums;
}

.mv-deadline > :not(:first-child) {
  text-align: right;
}

.mv-deadline::before {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  background: var(--mv-tone);
  content: '';
}
</style>
