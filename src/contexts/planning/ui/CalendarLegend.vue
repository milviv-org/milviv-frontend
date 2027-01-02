<script setup lang="ts">
import IconDone from '~icons/lucide/circle-check'
import IconPlans from '~icons/lucide/clock'
import IconFlag from '~icons/lucide/flag'
import IconRepeat from '~icons/lucide/repeat'

import type { CalendarView } from '../domain/period'

defineProps<{ view: CalendarView }>()
</script>

<template>
  <ul class="mv-legend" aria-label="Обозначения">
    <li v-if="view === 'month'"><IconPlans />планы</li>
    <li v-else><IconRepeat />повторяется</li>
    <li><i class="mv-due-dot" data-level="ADEPT" />срок задачи, цвет — сложность</li>
    <li><i class="mv-due-dot" data-overdue />просрочено</li>
    <li><IconDone class="mv-mark-done" />выполнено</li>
    <li><IconFlag />срок проекта</li>
  </ul>
</template>

<style>
.mv-legend {
  --mv-icon-size: 14px;

  display: flex;
  flex-wrap: wrap;
  gap: 6px var(--space-5);
  margin: 0;
  padding: 0;
  color: var(--color-text-muted);
  font: var(--font-small);
  list-style: none;
}

.mv-legend li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
</style>
