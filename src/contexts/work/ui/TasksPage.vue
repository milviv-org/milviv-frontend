<script setup lang="ts">
import { computed, watch } from 'vue'

import {
  AppLoadError,
  AppPage,
  AppPager,
  AppSearch,
  AppSelect,
  AppTabs,
  type ChoiceOption,
} from '@/shared/ui'

import { SEARCH_MAX } from '../application/ports'
import EmptyTasks from './EmptyTasks.vue'
import { toTaskFilter, useTaskFilters, type StatusTab } from './task-filters'
import TaskList from './TaskList.vue'
import TaskListSkeleton from './TaskListSkeleton.vue'
import { useParents } from './use-parents'
import { useTaskList } from './use-task-list'

const TABS: readonly ChoiceOption<StatusTab>[] = [
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
  { value: 'cancelled', label: 'Отменённые' },
  { value: 'all', label: 'Все' },
]

const { filters, tab, projectId, goalId, text, page, clear } = useTaskFilters()
const parents = useParents()
const { data, error, isLoading, reload } = useTaskList(() => ({
  filter: toTaskFilter(filters.value),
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

// Удалили последнюю задачу на странице — показываем предыдущую.
watch(data, (loaded) => {
  if (loaded?.tasks.length === 0 && page.value > 1) page.value--
})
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
        <AppLoadError v-if="error" :error @retry="reload" />
        <TaskListSkeleton v-else-if="!data" />
        <div v-else class="mv-tasks__content" :aria-busy="isLoading">
          <TaskList v-if="data.tasks.length > 0" :tasks="data.tasks" :parents label="Задачи" />
          <EmptyTasks
            v-else
            :tab
            :filter="emptyFilter"
            @open-active="tab = 'active'"
            @clear="clear"
          />
          <AppPager v-model="page" :has-next="data.hasNext" />
        </div>
      </div>
    </AppTabs>
  </AppPage>
</template>

<style>
.mv-tasks,
.mv-tasks__content {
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

/* Прежний список ждёт новый. Задержка — чтобы быстрый ответ не мигал. */
.mv-tasks__content[aria-busy='true'] {
  opacity: 0.6;
  transition: opacity var(--duration-base) var(--ease-standard) 200ms;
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
