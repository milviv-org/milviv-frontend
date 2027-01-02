<script setup lang="ts">
import { computed } from 'vue'
import IconCalendar from '~icons/lucide/calendar'

import { countOf } from '@/shared/text/number'
import { AppBadge } from '@/shared/ui'

import type { Task } from '../../domain/task'
import DifficultyBadge from '../DifficultyBadge.vue'
import { TASK_STATUS } from './task-status'
import { taskWhen } from './task-when'

const { task } = defineProps<{ task: Task }>()

const status = computed(() => TASK_STATUS[task.status])
const when = computed(() => taskWhen(task))
const points = computed(() => countOf(task.points, ['балл', 'балла', 'баллов']))
</script>

<template>
  <div class="mv-task__meta" :data-level="task.difficulty">
    <AppBadge :tone="status.tone">{{ status.name }}</AppBadge>
    <DifficultyBadge :difficulty="task.difficulty" />
    <span v-if="task.status === 'CANCELLED'">{{ points }} — не начислены</span>
    <span v-else class="mv-task__points">{{ points }}</span>
    <span v-if="task.status !== 'CANCELLED'" class="mv-task__item" :data-due="when.due">
      <IconCalendar v-if="when.due" />{{ when.text }}
    </span>
  </div>
</template>

<style src="../difficulty.css"></style>

<style src="./task-card.css"></style>
