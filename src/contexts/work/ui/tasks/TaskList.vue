<script setup lang="ts">
import { ref } from 'vue'

import type { Task } from '../../domain/task'
import ActionConfirm from '../ActionConfirm.vue'
import type { Parents } from '../use-parents'
import { useWork } from '../work-injection'
import { useTaskActions } from './use-task-actions'
import { taskDelay, taskDoneTime, taskWhen } from './task-when'
import TaskCard from './TaskCard.vue'

/** Карточки задач со всеми действиями. Список обновит тот, кто его загрузил: useTaskList. */
const { parents, within } = defineProps<{
  tasks: readonly Task[]
  parents: Parents
  label: string
  /** Страница, где стоит список: повторять в карточках то, что ясно и так, незачем. */
  within?: 'project' | 'goal' | 'today' | 'done-today'
}>()

defineSlots<{ action?(props: { task: Task }): unknown }>()

const { editors, panels } = useWork()
const { itemActions, complete, askCancel, askRemove } = useTaskActions()
const { busyId, isAsking } = itemActions

/** Задача, которую выполнили здесь последней: под ней место для вопросов. */
const completedId = ref<string>()
async function completeHere(task: Task) {
  if (await complete(task)) completedId.value = task.id
}

const projectOf = (task: Task) =>
  within === 'project' ? null : parents.findProject(task.projectId)
const goalOf = (task: Task) => (within === 'goal' ? null : parents.findGoal(task.goalId))
function whenOf(task: Task) {
  if (within === 'today') return taskDelay(task)
  return within === 'done-today' ? taskDoneTime(task) : taskWhen(task)
}
</script>

<template>
  <ul class="mv-task-list" :aria-label="label">
    <template v-for="task in tasks" :key="task.id">
      <TaskCard
        :task
        :project="projectOf(task)"
        :goal="goalOf(task)"
        :when="whenOf(task)"
        :busy="busyId === task.id && !isAsking"
        @complete="completeHere(task)"
        @edit="editors.tasks.edit(task)"
        @cancel="askCancel(task)"
        @remove="askRemove(task)"
      >
        <template v-if="$slots.action" #action><slot name="action" :task /></template>
      </TaskCard>
      <li v-if="task.id === completedId" class="mv-task-list__panel">
        <component
          :is="panels.afterCompletion"
          :task-id="task.id"
          :task-page="{ name: 'task', params: { id: task.id } }"
        />
      </li>
    </template>
  </ul>
  <ActionConfirm :actions="itemActions" />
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

/* Пока показать нечего, не занимает место в списке. */
.mv-task-list__panel:empty {
  display: none;
}
</style>
