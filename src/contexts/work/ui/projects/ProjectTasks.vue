<script setup lang="ts">
import { computed } from 'vue'
import IconListChecks from '~icons/lucide/list-checks'
import IconPlus from '~icons/lucide/plus'

import { AppButton, AppEmptyState, AppPagedList, AppSection, AppTabs } from '@/shared/ui'

import { countedTasks, type Progress } from '../../domain/progress'
import type { Project } from '../../domain/project'
import { isOpen } from '../../domain/status'
import { toFilter, useListFilters, type StatusTab } from '../list-filters'
import TaskList from '../tasks/TaskList.vue'
import TaskListSkeleton from '../tasks/TaskListSkeleton.vue'
import { useTaskList } from '../tasks/use-task-list'
import type { Parents } from '../use-parents'
import { useWork } from '../work-injection'
import { emptyProjectTasks } from './empty-project-tasks-text'

const { project, progress } = defineProps<{
  project: Project
  progress: Progress
  parents: Parents
}>()

const { editors } = useWork()
const { filters, tab, page } = useListFilters()
const { data, error, isLoading, reload } = useTaskList(() => ({
  filter: {
    status: toFilter(filters.value).status,
    projectId: project.id,
    goalId: null,
    text: null,
  },
  page: filters.value.page,
}))

const tabs = computed(() => {
  const { active, completed, cancelled } = progress
  const all = countedTasks(progress) + cancelled
  return [
    { value: 'active', label: 'Активные', count: active },
    { value: 'completed', label: 'Выполненные', count: completed },
    { value: 'cancelled', label: 'Отменённые', count: cancelled },
    { value: 'all', label: 'Все', count: all },
  ] satisfies { value: StatusTab; label: string; count: number }[]
})
const empty = computed(() => emptyProjectTasks(tab.value, project.status))
</script>

<template>
  <AppSection title="Задачи проекта">
    <template v-if="isOpen(project)" #action>
      <AppButton variant="primary" @click="editors.tasks.create({ projectId: project.id })">
        <IconPlus />Добавить задачу
      </AppButton>
    </template>
    <AppTabs v-model="tab" :tabs label="Задачи проекта по статусу">
      <AppPagedList
        v-model:page="page"
        class="mv-project-tasks"
        :data
        :error
        :loading="isLoading"
        @retry="reload"
      >
        <template #default="{ items }">
          <TaskList :tasks="items" :parents label="Задачи проекта" within="project" />
        </template>
        <template #skeleton><TaskListSkeleton /></template>
        <template #empty>
          <AppEmptyState :title="empty.title" :text="empty.text">
            <template #icon><IconListChecks /></template>
            <AppButton v-if="empty.next" @click="tab = empty.next.tab">
              {{ empty.next.action }}
            </AppButton>
          </AppEmptyState>
        </template>
      </AppPagedList>
    </AppTabs>
  </AppSection>
</template>

<style>
.mv-project-tasks {
  margin-top: var(--space-4);
}
</style>
