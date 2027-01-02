<script setup lang="ts">
import IconBan from '~icons/lucide/ban'

import { AppDoneCheck } from '@/shared/ui'

import type { Task } from '../../domain/task'

/** Кружок слева в карточке. У отменённой задачи вместо него значок. */
defineProps<{ task: Task; busy: boolean }>()
const emit = defineEmits<{ complete: [] }>()
</script>

<template>
  <span v-if="task.status === 'CANCELLED'" class="mv-task-check">
    <IconBan /><span class="mv-sr-only">Отменена</span>
  </span>
  <AppDoneCheck
    v-else
    :label="`Выполнить: ${task.title}`"
    :done="task.status === 'COMPLETED'"
    :busy
    @complete="emit('complete')"
  />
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
</style>
