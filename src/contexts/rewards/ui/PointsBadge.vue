<script setup lang="ts">
import { computed } from 'vue'
import IconGem from '~icons/lucide/gem'

import { countOf, formatNumber } from '@/shared/text/number'

import { usePointsBalance } from './points-injection'

const { points } = usePointsBalance()

const view = computed(() =>
  points.value === null
    ? { text: '—', label: 'Баланс пока неизвестен' }
    : {
        text: formatNumber(points.value),
        label: `Баланс: ${countOf(points.value, ['балл', 'балла', 'баллов'])}`,
      },
)
</script>

<template>
  <span class="mv-points" role="status" :aria-label="view.label">
    <IconGem />
    <span class="mv-points__value">{{ view.text }}</span>
  </span>
</template>

<style>
.mv-points {
  --mv-icon-size: 16px;

  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 var(--space-3) 0 10px;
  border-radius: var(--radius-full);
  background: var(--color-surface-hover);
  font: var(--font-body-strong);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.mv-points .mv-icon {
  color: var(--difficulty-legendary);
}

.mv-points__value {
  min-width: 3ch;
  text-align: right;
}
</style>
