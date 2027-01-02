<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import IconCalendar from '~icons/lucide/calendar'
import IconEllipsis from '~icons/lucide/ellipsis'
import IconFolder from '~icons/lucide/folder-kanban'
import IconBan from '~icons/lucide/ban'
import IconPencil from '~icons/lucide/pencil'
import IconTarget from '~icons/lucide/target'
import IconTrash from '~icons/lucide/trash-2'

import { formatDeadline, formatMoment } from '@/shared/text/dates'
import { AppIconButton, AppMenu, AppMenuItem } from '@/shared/ui'

import type { GoalRef, ProjectRef } from '../../domain/parents'
import { isOpen } from '../../domain/status'
import type { Task } from '../../domain/task'
import DifficultyBadge from '../DifficultyBadge.vue'
import TaskCheck from './TaskCheck.vue'

const { task } = defineProps<{
  task: Task
  project: ProjectRef | null
  goal: GoalRef | null
  busy: boolean
}>()

const emit = defineEmits<{ complete: []; edit: []; cancel: []; remove: [] }>()

const when = computed(() => {
  if (task.status === 'CANCELLED') return { text: 'отменена' }
  if (task.completedAt) return { text: `выполнена ${formatMoment(task.completedAt)}` }
  if (!task.deadline) return { text: 'без срока' }
  const text = formatDeadline(task.deadline)
  return { text, due: task.overdue ? 'overdue' : text === 'сегодня' ? 'today' : 'later' }
})

/** Поощрение — только если задачу выполнили сейчас, а не когда список загрузили. */
const isRewarded = ref(false)
watch(
  () => task.status,
  (status) => {
    isRewarded.value = status === 'COMPLETED'
  },
)
</script>

<template>
  <li
    class="mv-task"
    :data-level="task.difficulty"
    :data-status="task.status"
    :data-rewarded="isRewarded || undefined"
  >
    <TaskCheck :task :busy @complete="emit('complete')" />
    <div class="mv-task__body">
      <span class="mv-task__title">{{ task.title }}</span>
      <div class="mv-task__meta">
        <DifficultyBadge :difficulty="task.difficulty" />
        <span class="mv-task__item" :data-due="when.due">
          <IconCalendar v-if="when.due" />{{ when.text }}
        </span>
        <span v-if="project" class="mv-task__item"><IconFolder />{{ project.title }}</span>
        <span v-if="goal" class="mv-task__item"><IconTarget />{{ goal.title }}</span>
      </div>
    </div>
    <div class="mv-task__side">
      <span class="mv-task__points"
        >{{ task.status === 'COMPLETED' ? '+' : '' }}{{ task.points }}</span
      >
      <AppMenu>
        <template #trigger>
          <AppIconButton :label="`Действия: ${task.title}`" size="sm" :tooltip="false">
            <IconEllipsis />
          </AppIconButton>
        </template>
        <AppMenuItem @select="emit('edit')">
          <template #icon><IconPencil /></template>Изменить
        </AppMenuItem>
        <AppMenuItem v-if="isOpen(task)" @select="emit('cancel')">
          <template #icon><IconBan /></template>Отменить задачу
        </AppMenuItem>
        <AppMenuItem danger @select="emit('remove')">
          <template #icon><IconTrash /></template>Удалить
        </AppMenuItem>
      </AppMenu>
    </div>
  </li>
</template>

<style src="./task-card.css"></style>
