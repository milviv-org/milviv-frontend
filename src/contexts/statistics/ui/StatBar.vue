<script setup lang="ts">
import { computed } from 'vue'

/** Строка «подпись — полоса — число». Длина полосы — относительно самой большой строки. */
const { value, max } = defineProps<{
  value: number
  max: number
  /** Без него полоса берёт цвет уровня сложности из `data-level`. */
  tone?: 'success' | 'accent' | 'warning' | 'neutral'
}>()
defineSlots<{ label(): unknown; default(): unknown }>()

const width = computed(() => `${max ? (value / max) * 100 : 0}%`)
</script>

<template>
  <li class="mv-stat-bar" :data-tone="tone">
    <span><slot name="label" /></span>
    <span class="mv-stat-bar__track" aria-hidden="true">
      <span class="mv-stat-bar__fill" :style="{ width }" />
    </span>
    <span class="mv-stat-bar__value"><slot /></span>
  </li>
</template>

<style>
.mv-stat-bars {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Колонки общие на весь список: полосы начинаются на одной линии. */
.mv-stat-bar {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: center;
  font: var(--font-small);
}

.mv-stat-bar__track {
  height: 8px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-surface-hover);
}

.mv-stat-bar__fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--mv-tone, var(--mv-level));
  transition: width var(--duration-slow) var(--ease-standard);
}

.mv-stat-bar__value {
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
}

:is(.mv-stat-bar, .mv-deadline)[data-tone='success'] {
  --mv-tone: var(--color-success);
}

:is(.mv-stat-bar, .mv-deadline)[data-tone='accent'] {
  --mv-tone: var(--color-accent);
}

:is(.mv-stat-bar, .mv-deadline)[data-tone='warning'] {
  --mv-tone: var(--color-warning);
}

:is(.mv-stat-bar, .mv-deadline)[data-tone='neutral'] {
  --mv-tone: var(--color-border-strong);
}
</style>
