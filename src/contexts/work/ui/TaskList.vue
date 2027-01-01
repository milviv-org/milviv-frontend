<script setup lang="ts">
import { AppConfirm } from '@/shared/ui'

import type { Task } from '../domain/task'
import TaskCard from './TaskCard.vue'
import type { Parents } from './use-parents'
import { useTaskActions } from './use-task-actions'
import { useWork } from './work-injection'

/** Карточки задач со всеми действиями. Список обновит тот, кто его загрузил: useTaskList. */
defineProps<{ tasks: readonly Task[]; parents: Parents; label: string }>()

const { editor } = useWork()
const { busyId, pending, isAsking, complete, askCancel, askRemove } = useTaskActions()
</script>

<template>
  <ul class="mv-task-list" :aria-label="label">
    <TaskCard
      v-for="task in tasks"
      :key="task.id"
      :task
      :project="parents.findProject(task.projectId)"
      :goal="parents.findGoal(task.goalId)"
      :busy="busyId === task.id && !isAsking"
      @complete="complete(task)"
      @edit="editor.edit(task)"
      @cancel="askCancel(task)"
      @remove="askRemove(task)"
    />
  </ul>
  <AppConfirm
    v-if="pending"
    v-model:open="isAsking"
    :title="pending.question.title"
    :text="pending.question.text"
    :action="pending.question.action"
    cancel="Оставить"
    :loading="busyId !== undefined"
    @confirm="pending.confirm"
  />
</template>

<style>
.mv-task-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
