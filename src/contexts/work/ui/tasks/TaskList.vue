<script setup lang="ts">
import type { Task } from '../../domain/task'
import ActionConfirm from '../ActionConfirm.vue'
import { useItemActions } from '../use-item-actions'
import type { Parents } from '../use-parents'
import { useWork } from '../work-injection'
import { cancelQuestion, removeQuestion } from './task-questions'
import TaskCard from './TaskCard.vue'

/** Карточки задач со всеми действиями. Список обновит тот, кто его загрузил: useTaskList. */
const { parents, within } = defineProps<{
  tasks: readonly Task[]
  parents: Parents
  label: string
  /** Страница, где стоит список: повторять её название в каждой карточке незачем. */
  within?: 'project' | 'goal'
}>()

const { commands, editors } = useWork()
const actions = useItemActions()
const { busyId, isAsking, run, ask } = actions

const projectOf = (task: Task) =>
  within === 'project' ? null : parents.findProject(task.projectId)
const goalOf = (task: Task) => (within === 'goal' ? null : parents.findGoal(task.goalId))

const complete = (task: Task) =>
  run(task.id, () => commands.tasks.complete(task), 'Не удалось выполнить задачу')
const askCancel = (task: Task) =>
  ask(task.id, cancelQuestion(task), () => commands.tasks.cancel(task))
const askRemove = (task: Task) =>
  ask(task.id, removeQuestion(task), () => commands.tasks.remove(task))
</script>

<template>
  <ul class="mv-task-list" :aria-label="label">
    <TaskCard
      v-for="task in tasks"
      :key="task.id"
      :task
      :project="projectOf(task)"
      :goal="goalOf(task)"
      :busy="busyId === task.id && !isAsking"
      @complete="complete(task)"
      @edit="editors.tasks.edit(task)"
      @cancel="askCancel(task)"
      @remove="askRemove(task)"
    />
  </ul>
  <ActionConfirm :actions />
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
