<script setup lang="ts">
import { AppDifficultyBadge, AppDoneCheck } from '@/shared/ui'

import type { CalendarTask } from '../../domain/calendar'

defineProps<{
  task: CalendarTask
  done?: boolean
  busy?: boolean
  /** «просрочено на 2 дня» */
  late?: string
}>()
const emit = defineEmits<{ complete: [] }>()
</script>

<template>
  <div class="mv-day-item" :data-level="task.difficulty">
    <AppDoneCheck
      :label="`Выполнить: ${task.title}`"
      :done="done ?? false"
      :busy="busy ?? false"
      @complete="emit('complete')"
    />
    <span class="mv-day-item__body">
      <RouterLink
        class="mv-day-item__link"
        :data-done="done || undefined"
        :to="{ name: 'task', params: { id: task.id } }"
      >
        {{ task.title }}
      </RouterLink>
      <AppDifficultyBadge :difficulty="task.difficulty" />
      <span v-if="late" class="mv-mark-overdue">{{ late }}</span>
    </span>
    <span class="mv-day-item__points">{{ done ? '+' : '' }}{{ task.points }}</span>
  </div>
</template>

<style src="./day-item.css"></style>
