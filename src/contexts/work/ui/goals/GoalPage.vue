<script setup lang="ts">
import { computed } from 'vue'
import IconPencil from '~icons/lucide/pencil'
import IconTrash from '~icons/lucide/trash-2'

import { isAppError } from '@/shared/kernel/app-error'
import { AppActions, AppLoadError, AppPage, type PageAction, useItemActions } from '@/shared/ui'

import ActionConfirm from '../ActionConfirm.vue'
import CardGridSkeleton from '../CardGridSkeleton.vue'
import MissingItem from '../MissingItem.vue'
import type { Question } from '../question'
import { useLeaveWhenRemoved } from '../use-leave-when-removed'
import { useParents } from '../use-parents'
import { useWork } from '../work-injection'
import { removeQuestion } from './goal-questions'
import GoalProgressView from './GoalProgressView.vue'
import GoalProjects from './GoalProjects.vue'
import GoalTasks from './GoalTasks.vue'
import { useGoal } from './use-goals'

const { id } = defineProps<{ id: string }>()

const PARENT = { title: 'Цели', to: { name: 'goals' } }

const { commands, editors } = useWork()
const parents = useParents()
const { data, error, reload } = useGoal(() => id)
useLeaveWhenRemoved('goalRemoved', ({ goalId }) => goalId === id, 'goals')

const itemActions = useItemActions<Question>()

const actions = computed<PageAction[]>(() => {
  const goal = data.value?.goal
  if (!goal) return []
  const remove = () => itemActions.ask(id, removeQuestion(goal), () => commands.goals.remove(goal))
  return [
    { title: 'Изменить', icon: IconPencil, run: () => editors.goals.edit(goal) },
    { title: 'Удалить цель', icon: IconTrash, run: remove, tone: 'danger' },
  ]
})
</script>

<template>
  <MissingItem
    v-if="isAppError(error, 'NOT_FOUND')"
    title="Цель не найдена"
    action="Все цели"
    :to="PARENT.to"
  />
  <AppLoadError v-else-if="error" :error @retry="reload" />
  <AppPage v-else-if="!data" title="Цель" :parent="PARENT" wide>
    <CardGridSkeleton label="Загрузка цели" :columns="3" />
  </AppPage>
  <AppPage v-else :title="data.goal.title" :parent="PARENT" wide>
    <template #actions><AppActions label="Действия с целью" :actions /></template>
    <template v-if="data.goal.description" #details>
      <p class="mv-goal__text">{{ data.goal.description }}</p>
    </template>
    <section class="mv-work-card mv-goal__progress" aria-label="Прогресс цели">
      <GoalProgressView :progress="data.progress" />
      <p class="mv-work-card__note">
        Считаются задачи цели и её проектов, каждая один раз. Отменённые не учитываются.
      </p>
    </section>
    <GoalProjects :goal-id="id" />
    <GoalTasks :goal-id="id" :parents />
  </AppPage>
  <ActionConfirm :actions="itemActions" />
</template>

<style>
.mv-goal__text {
  max-width: 720px;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.mv-goal__progress {
  height: auto;
}
</style>
