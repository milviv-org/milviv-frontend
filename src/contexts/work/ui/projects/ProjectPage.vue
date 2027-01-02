<script setup lang="ts">
import { computed } from 'vue'
import IconBan from '~icons/lucide/ban'
import IconCheck from '~icons/lucide/circle-check'
import IconPencil from '~icons/lucide/pencil'
import IconTrash from '~icons/lucide/trash-2'

import { isAppError } from '@/shared/kernel/app-error'
import { AppActions, AppLoadError, AppPage, AppSection, type PageAction } from '@/shared/ui'

import { isOpen } from '../../domain/status'
import ActionConfirm from '../ActionConfirm.vue'
import CardGridSkeleton from '../CardGridSkeleton.vue'
import MissingItem from '../MissingItem.vue'
import { useItemActions } from '../use-item-actions'
import { useLeaveWhenRemoved } from '../use-leave-when-removed'
import { useParents } from '../use-parents'
import { useWork } from '../work-injection'
import { cancelQuestion, completeQuestion, removeQuestion } from './project-questions'
import ProjectBadges from './ProjectBadges.vue'
import ProjectSummary from './ProjectSummary.vue'
import ProjectTasks from './ProjectTasks.vue'
import { useProject } from './use-project'

const { id } = defineProps<{ id: string }>()

const PARENT = { title: 'Проекты', to: { name: 'projects' } }

const { commands, editors } = useWork()
const parents = useParents()
const { data, error, reload } = useProject(() => id)
useLeaveWhenRemoved('projectRemoved', ({ projectId }) => projectId === id, 'projects')

const itemActions = useItemActions()
const { ask } = itemActions

const goal = computed(() => parents.findGoal(data.value?.project.goalId ?? null))

const actions = computed<PageAction[]>(() => {
  if (!data.value) return []
  const { project, progress } = data.value
  const complete = () =>
    ask(id, completeQuestion(project, progress), () => commands.projects.complete(project))
  const cancel = () =>
    ask(id, cancelQuestion(project, progress), () => commands.projects.cancel(project))
  const remove = () => ask(id, removeQuestion(project), () => commands.projects.remove(project))
  const edit = () => editors.projects.edit(project)

  const open = isOpen(project)
  return [
    ...(open ? [{ title: 'Завершить проект', icon: IconCheck, run: complete }] : []),
    { title: 'Изменить', icon: IconPencil, run: edit },
    ...(open ? [{ title: 'Отменить проект', icon: IconBan, run: cancel, tone: 'quiet' }] : []),
    { title: 'Удалить проект', icon: IconTrash, run: remove, tone: 'danger' },
  ] as PageAction[]
})
</script>

<template>
  <MissingItem
    v-if="isAppError(error, 'NOT_FOUND')"
    title="Проект не найден"
    action="Все проекты"
    :to="PARENT.to"
  />
  <AppLoadError v-else-if="error" :error @retry="reload" />
  <AppPage v-else-if="!data" title="Проект" :parent="PARENT" wide>
    <CardGridSkeleton label="Загрузка проекта" :columns="2" />
  </AppPage>
  <AppPage v-else :title="data.project.title" :parent="PARENT" wide actions-below>
    <template #actions><AppActions label="Действия с проектом" :actions /></template>
    <template #details><ProjectBadges :project="data.project" :goal /></template>
    <div class="mv-project">
      <AppSection v-if="data.project.description" class="mv-project__about" title="Описание">
        <p class="mv-project__text">{{ data.project.description }}</p>
      </AppSection>
      <ProjectSummary
        class="mv-project__summary"
        :project="data.project"
        :progress="data.progress"
        :goal
      />
      <ProjectTasks
        class="mv-project__tasks"
        :project="data.project"
        :progress="data.progress"
        :parents
      />
    </div>
  </AppPage>
  <ActionConfirm :actions="itemActions" />
</template>

<style>
.mv-project {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
}

.mv-project__text {
  max-width: 640px;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

@media (width >= 1024px) {
  .mv-project {
    grid-template-rows: auto 1fr;
    grid-template-columns: minmax(0, 1fr) 336px;
    align-items: start;
    gap: var(--space-8);
  }

  .mv-project__summary {
    grid-row: 1 / span 2;
    grid-column: 2;
  }

  .mv-project__tasks {
    grid-column: 1;
  }
}
</style>
