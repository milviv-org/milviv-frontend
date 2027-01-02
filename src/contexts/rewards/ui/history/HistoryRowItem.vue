<script setup lang="ts">
import { computed } from 'vue'
import IconCheck from '~icons/lucide/circle-check'
import IconGift from '~icons/lucide/gift'
import IconLock from '~icons/lucide/lock'

import { formatNumber } from '@/shared/text/number'

import { pointsText } from '../reward-text'
import type { HistoryRow } from './history-row'

const { row } = defineProps<{ row: HistoryRow }>()

const ICONS = { task: IconCheck, reward: IconGift, hidden: IconLock } as const

const amount = computed(() => {
  const value = Math.abs(row.amount)
  return row.amount > 0
    ? { text: `+${formatNumber(value)}`, label: `Начислено ${pointsText(value)}` }
    : { text: `−${formatNumber(value)}`, label: `Списано ${pointsText(value)}` }
})
</script>

<template>
  <li class="mv-history-row">
    <span class="mv-history-row__icon" :data-kind="row.icon" aria-hidden="true">
      <component :is="ICONS[row.icon]" />
    </span>
    <div class="mv-history-row__text">
      <p>
        {{ row.text }}
        <RouterLink v-if="row.to" :to="row.to">{{ row.title }}</RouterLink>
        <template v-else>{{ row.title }}</template>
      </p>
      <small>{{ row.time }}{{ row.note ? ` · ${row.note}` : '' }}</small>
    </div>
    <span class="mv-history-row__amount" :data-earned="row.amount > 0 || undefined">
      <span aria-hidden="true">{{ amount.text }}</span>
      <span class="mv-sr-only">{{ amount.label }}</span>
    </span>
  </li>
</template>

<style>
.mv-history-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 10px var(--space-4);
}

.mv-history-row + .mv-history-row {
  border-top: 1px solid var(--color-border);
}

.mv-history-row__icon {
  --mv-icon-size: 16px;

  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  background: var(--color-surface-hover);
}

.mv-history-row__icon[data-kind='task'] {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.mv-history-row__icon[data-kind='reward'] {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.mv-history-row__text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.mv-history-row__text a {
  font-weight: 600;
}

.mv-history-row__text small {
  color: var(--color-text-muted);
  font: var(--font-small);
  font-variant-numeric: tabular-nums;
}

.mv-history-row__amount {
  flex: none;
  font: var(--font-body-strong);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.mv-history-row__amount[data-earned] {
  color: var(--color-success);
}
</style>
