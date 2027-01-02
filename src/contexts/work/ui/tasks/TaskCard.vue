<script setup lang="ts">
import { ref, watch } from 'vue'
import IconCalendar from '~icons/lucide/calendar'
import IconEllipsis from '~icons/lucide/ellipsis'
import IconFolder from '~icons/lucide/folder-kanban'
import IconBan from '~icons/lucide/ban'
import IconPencil from '~icons/lucide/pencil'
import IconTarget from '~icons/lucide/target'
import IconTrash from '~icons/lucide/trash-2'

import { AppDifficultyBadge, AppIconButton, AppMenu, AppMenuItem } from '@/shared/ui'

import type { GoalRef, ProjectRef } from '../../domain/parents'
import { isOpen } from '../../domain/status'
import type { Task } from '../../domain/task'
import type { TaskWhen } from './task-when'
import TaskCheck from './TaskCheck.vue'

const { task } = defineProps<{
  task: Task
  project: ProjectRef | null
  goal: GoalRef | null
  /** `null` — время понятно и без подписи. */
  when: TaskWhen | null
  busy: boolean
}>()

const emit = defineEmits<{ complete: []; edit: []; cancel: []; remove: [] }>()

defineSlots<{
  /** Кнопка под названием, если на этом экране есть главное действие. */
  action?(): unknown
}>()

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
      <RouterLink class="mv-task__title" :to="{ name: 'task', params: { id: task.id } }">
        {{ task.title }}
      </RouterLink>
      <div class="mv-task__meta">
        <AppDifficultyBadge :difficulty="task.difficulty" />
        <span v-if="when" class="mv-task__item" :data-due="when.due">
          <IconCalendar v-if="when.due" />{{ when.text }}
        </span>
        <span v-if="project" class="mv-task__item"><IconFolder />{{ project.title }}</span>
        <span v-if="goal" class="mv-task__item"><IconTarget />{{ goal.title }}</span>
        <div v-if="$slots.action" class="mv-task__action"><slot name="action" /></div>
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
