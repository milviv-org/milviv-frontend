<script setup lang="ts">
import { formatNumber } from '@/shared/text/number'

/** Крупное число и слова под ним. */
defineProps<{ value: number; text: string; plus?: boolean }>()
defineSlots<{ default?(): unknown }>()
</script>

<template>
  <p class="mv-stat-number">
    <span class="mv-stat-number__value">
      <slot />{{ plus && value ? '+' : '' }}{{ formatNumber(value) }}
    </span>
    {{ text }}
  </p>
</template>

<style>
.mv-stat-number {
  display: flex;
  flex-direction: column;
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-stat-number__value {
  --mv-icon-size: 24px;

  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text);
  font: 700 28px/36px var(--font-sans);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.mv-stat-number__value .mv-icon {
  color: var(--difficulty-legendary);
}
</style>
