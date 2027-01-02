<script setup lang="ts">
import IconBan from '~icons/lucide/ban'

import { AppSpinner } from '@/shared/ui'

import { isOpen } from '../../domain/status'
import type { Task } from '../../domain/task'

/** Кружок слева в карточке. Снять отметку нельзя: выполнение необратимо. */
const { task, busy } = defineProps<{ task: Task; busy: boolean }>()
const emit = defineEmits<{ complete: [] }>()

/** Кнопка не отключается и не исчезает, чтобы после выполнения фокус остался на ней. */
function onClick() {
  if (isOpen(task) && !busy) emit('complete')
}
</script>

<template>
  <span v-if="task.status === 'CANCELLED'" class="mv-task-check">
    <IconBan /><span class="mv-sr-only">Отменена</span>
  </span>
  <button
    v-else
    type="button"
    role="checkbox"
    class="mv-task-check"
    :aria-checked="task.status === 'COMPLETED'"
    :aria-disabled="!isOpen(task)"
    :aria-busy="busy || undefined"
    :aria-label="`Выполнить: ${task.title}`"
    @click="onClick"
  >
    <AppSpinner v-if="busy" size="sm" />
    <svg v-else viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5" /></svg>
  </button>
</template>

<style>
.mv-task-check {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  color: var(--color-text-muted);
}

button.mv-task-check {
  position: relative;
  padding: 0;
  border: 2px solid var(--mv-level);
  border-radius: 50%;
  background: transparent;
  color: var(--mv-level);
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard);
}

/* Область нажатия больше кружка: 44 px. */
button.mv-task-check::after {
  position: absolute;
  inset: -12px;
  content: '';
}

.mv-task-check path {
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 22;
  stroke-dashoffset: 22;
  transition: stroke-dashoffset var(--duration-base) var(--ease-standard);
}

@media (hover: hover) {
  .mv-task-check:hover path {
    opacity: 0.6;
    stroke-dashoffset: 0;
  }
}

.mv-task-check[aria-checked='true'] {
  border-color: var(--color-success);
  background: var(--color-success);
  color: var(--color-surface);
  cursor: default;
}

.mv-task-check[aria-checked='true'] path {
  opacity: 1;
  stroke-dashoffset: 0;
}
</style>
