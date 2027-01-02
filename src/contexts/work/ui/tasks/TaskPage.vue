<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { computed } from 'vue'
import IconBan from '~icons/lucide/ban'
import IconCheck from '~icons/lucide/check'
import IconPencil from '~icons/lucide/pencil'
import IconTrash from '~icons/lucide/trash-2'

import { isAppError } from '@/shared/kernel/app-error'
import {
  AppActions,
  AppButton,
  AppLoadError,
  AppPage,
  AppSection,
  AppSkeleton,
  type PageAction,
} from '@/shared/ui'

import { isOpen } from '../../domain/status'
import ActionConfirm from '../ActionConfirm.vue'
import MissingItem from '../MissingItem.vue'
import { useLeaveWhenRemoved } from '../use-leave-when-removed'
import { useParents } from '../use-parents'
import { useWork } from '../work-injection'
import { useTask } from './use-task'
import { useTaskActions } from './use-task-actions'
import TaskBadges from './TaskBadges.vue'
import TaskSummary from './TaskSummary.vue'

const { id } = defineProps<{ id: string }>()

const PARENT = { title: 'Задачи', to: { name: 'tasks' } }

const { editors, panels } = useWork()
const parents = useParents()
const { data: task, error, reload } = useTask(() => id)
useLeaveWhenRemoved('taskRemoved', ({ taskId }) => taskId === id, 'tasks')

const { itemActions, complete, askCancel, askRemove } = useTaskActions()
const isDesktop = useMediaQuery('(width >= 1024px)')

const actions = computed<PageAction[]>(() => {
  const current = task.value
  if (!current) return []
  const edit = { title: 'Изменить', icon: IconPencil, run: () => editors.tasks.edit(current) }
  const remove: PageAction = {
    title: 'Удалить задачу',
    icon: IconTrash,
    run: () => askRemove(current),
    tone: 'danger',
  }
  if (!isOpen(current)) return [edit, remove]

  const finish: PageAction = {
    title: 'Выполнить',
    icon: IconCheck,
    run: () => void complete(current),
    tone: 'primary',
  }
  const cancel: PageAction = {
    title: 'Отменить задачу',
    icon: IconBan,
    run: () => askCancel(current),
    tone: 'quiet',
  }
  // На телефоне «Выполнить» — отдельная кнопка: главное действие не прячем в меню.
  return [...(isDesktop.value ? [finish] : []), edit, cancel, remove]
})

/** После выполнения главное на странице — ответы. */
const parts = computed(() =>
  task.value?.status === 'COMPLETED'
    ? (['reflection', 'summary', 'description', 'plans'] as const)
    : (['summary', 'description', 'plans', 'reflection'] as const),
)
</script>

<template>
  <MissingItem
    v-if="isAppError(error, 'NOT_FOUND')"
    title="Задача не найдена"
    action="Все задачи"
    :to="PARENT.to"
  />
  <AppLoadError v-else-if="error" :error @retry="reload" />
  <AppPage v-else-if="!task" title="Задача" :parent="PARENT" wide>
    <AppSkeleton height="320px" />
  </AppPage>
  <AppPage v-else :title="task.title" :parent="PARENT" wide actions-below>
    <template #actions><AppActions label="Действия с задачей" :actions /></template>
    <template #details>
      <TaskBadges :task />
      <AppButton
        v-if="!isDesktop && isOpen(task)"
        variant="primary"
        block
        :loading="itemActions.busyId.value === id && !itemActions.isAsking.value"
        @click="complete(task)"
      >
        <IconCheck />Выполнить
      </AppButton>
    </template>
    <div class="mv-detail">
      <!-- Ключи сохраняют разделы при перестановке: они не загружаются заново. -->
      <template v-for="part in parts" :key="part">
        <TaskSummary
          v-if="part === 'summary'"
          class="mv-detail__side"
          :task
          :project="parents.findProject(task.projectId)"
          :goal="parents.findGoal(task.goalId)"
        />
        <AppSection v-else-if="part === 'description' && task.description" title="Описание">
          <p class="mv-detail__text">{{ task.description }}</p>
        </AppSection>
        <div v-else-if="part === 'plans'" class="mv-detail__plans">
          <component
            :is="panels.plansSection"
            :task-id="id"
            :task-title="task.title"
            :status="task.status"
          />
        </div>
        <div v-else-if="part === 'reflection'">
          <component :is="panels.reflectionSection" :task-id="id" :status="task.status" />
        </div>
      </template>
    </div>
  </AppPage>
  <ActionConfirm :actions="itemActions" />
</template>

<style src="../detail.css"></style>
