<script setup lang="ts">
import { computed } from 'vue'

import {
  AppPage,
  AppPagedList,
  AppSearch,
  AppSelect,
  AppTabs,
  type ChoiceOption,
} from '@/shared/ui'

import { SEARCH_MAX } from '../../application/ports'
import EmptyTasks from './EmptyTasks.vue'
import { toFilter, useListFilters, type StatusTab } from '../list-filters'
import TaskList from './TaskList.vue'
import TaskListSkeleton from './TaskListSkeleton.vue'
import { useParents } from '../use-parents'
import { useTaskList } from './use-task-list'

const TABS: readonly ChoiceOption<StatusTab>[] = [
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
  { value: 'cancelled', label: 'Отменённые' },
  { value: 'all', label: 'Все' },
]

const { filters, tab, projectId, goalId, text, page, clear } = useListFilters()
const parents = useParents()
const { data, error, isLoading, reload } = useTaskList(() => ({
  filter: toFilter(filters.value),
  page: filters.value.page,
}))

const option = ({ id, title }: { id: string; title: string }) => ({ value: id, label: title })
const projects = computed(() => parents.projects.value.map(option))
const goals = computed(() => parents.goals.value.map(option))

const emptyFilter = computed(() =>
  projectId.value || goalId.value || text.value
    ? {
        project: parents.findProject(projectId.value),
        goal: parents.findGoal(goalId.value),
        text: text.value,
      }
    : null,
)
</script>

<template>
  <AppPage title="Задачи">
    <AppTabs v-model="tab" :tabs="TABS" label="Задачи по статусу">
      <div class="mv-tasks">
        <div class="mv-tasks__filters">
          <AppSearch
            v-model="text"
            label="Поиск по задачам"
            placeholder="Найти задачу"
            :max-length="SEARCH_MAX"
          />
          <AppSelect
            v-model="projectId"
            label="Проект"
            placeholder="Все проекты"
            hide-label
            optional
            :options="projects"
          />
          <AppSelect
            v-model="goalId"
            label="Цель"
            placeholder="Все цели"
            hide-label
            optional
            :options="goals"
          />
        </div>
        <AppPagedList v-model:page="page" :data :error :loading="isLoading" @retry="reload">
          <template #default="{ items }">
            <TaskList :tasks="items" :parents label="Задачи" />
          </template>
          <template #skeleton><TaskListSkeleton /></template>
          <template #empty>
            <EmptyTasks :tab :filter="emptyFilter" @open-active="tab = 'active'" @clear="clear" />
          </template>
        </AppPagedList>
      </div>
    </AppTabs>
  </AppPage>
</template>

<style>
.mv-tasks {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.mv-tasks__filters {
  display: grid;
  margin-top: var(--space-4);
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

@media (width < 768px) {
  .mv-tasks__filters > .mv-search {
    grid-column: 1 / -1;
  }
}

@media (width >= 768px) {
  .mv-tasks__filters {
    grid-template-columns: minmax(0, 1fr) repeat(2, 180px);
  }
}
</style>
