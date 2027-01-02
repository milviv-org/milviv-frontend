<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

import { AppBadge, AppProgress } from '@/shared/ui'

import type { Progress } from '../../domain/progress'

/** Проект или цель: название, полоса и процент. */
defineProps<{ title: string; to: RouteLocationRaw; progress: Progress }>()
defineSlots<{
  /** Рядом с названием: статус или число проектов. */
  default?(): unknown
}>()
</script>

<template>
  <li class="mv-progress-row">
    <span class="mv-progress-row__name">
      <RouterLink class="mv-progress-row__title" :to>{{ title }}</RouterLink>
      <slot />
    </span>
    <AppBadge v-if="progress.percent === null" class="mv-progress-row__empty">Нет задач</AppBadge>
    <template v-else>
      <AppProgress
        :done="progress.done"
        :total="progress.total"
        :label="`Выполнено ${progress.done} из ${progress.total}`"
      />
      <span class="mv-progress-row__percent">{{ progress.percent }}%</span>
    </template>
  </li>
</template>

<style>
.mv-progress-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.mv-progress-row {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 96px 44px;
  align-items: center;
  gap: var(--space-3);
  min-height: 44px;
  padding: 10px 0;
  font: var(--font-small);
}

.mv-progress-row + .mv-progress-row {
  border-top: 1px solid var(--color-border);
}

.mv-progress-row__name {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
  color: var(--color-text-muted);
}

.mv-progress-row__title {
  color: var(--color-text);
  font: var(--font-label);
  overflow-wrap: anywhere;
}

/* Нажимается вся строка. */
.mv-progress-row__title::after {
  position: absolute;
  inset: 0;
  content: '';
}

.mv-progress-row:hover .mv-progress-row__title {
  color: var(--color-accent);
}

.mv-progress-row__empty {
  grid-column: 2 / -1;
  justify-self: start;
}

.mv-progress-row__percent {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

@media (width >= 1280px) {
  .mv-progress-row {
    grid-template-columns: minmax(0, 1fr) 140px 44px;
  }
}
</style>
