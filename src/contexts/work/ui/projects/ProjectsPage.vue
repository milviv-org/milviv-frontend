<script setup lang="ts">
import { computed } from 'vue'
import IconFolderPlus from '~icons/lucide/folder-plus'

import { AppPage, AppPagedList, AppSelect, AppTabs, type ChoiceOption } from '@/shared/ui'

import CardGrid from '../CardGrid.vue'
import CardGridSkeleton from '../CardGridSkeleton.vue'
import CreateButton from '../CreateButton.vue'
import { toFilter, useListFilters, type StatusTab } from '../list-filters'
import { useParents } from '../use-parents'
import { useWork } from '../work-injection'
import EmptyProjects from './EmptyProjects.vue'
import ProjectCard from './ProjectCard.vue'
import { useProjectList } from './use-project-list'

const TABS: readonly ChoiceOption<StatusTab>[] = [
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Завершённые' },
  { value: 'cancelled', label: 'Отменённые' },
  { value: 'all', label: 'Все' },
]

const { editors } = useWork()
const { filters, tab, goalId, page, clear } = useListFilters()
const parents = useParents()
const { data, error, isLoading, reload } = useProjectList(() => ({
  filter: toFilter(filters.value),
  page: filters.value.page,
}))

const goals = computed(() =>
  parents.goals.value.map(({ id, title }) => ({ value: id, label: title })),
)
</script>

<template>
  <AppPage title="Проекты" wide>
    <template #actions>
      <CreateButton label="Создать проект" @click="editors.projects.create()">
        <IconFolderPlus />
      </CreateButton>
    </template>
    <AppTabs v-model="tab" :tabs="TABS" label="Проекты по статусу">
      <template #aside>
        <AppSelect
          v-model="goalId"
          label="Цель"
          placeholder="Все цели"
          hide-label
          optional
          :options="goals"
        />
      </template>
      <AppPagedList
        v-model:page="page"
        class="mv-projects"
        :data
        :error
        :loading="isLoading"
        @retry="reload"
      >
        <template #default="{ items }">
          <CardGrid label="Проекты" :columns="2">
            <ProjectCard
              v-for="{ project, progress } in items"
              :key="project.id"
              :project
              :progress
              :goal="parents.findGoal(project.goalId)"
            />
          </CardGrid>
        </template>
        <template #skeleton>
          <CardGridSkeleton label="Загрузка проектов" :columns="2" />
        </template>
        <template #empty>
          <EmptyProjects
            :tab
            :filtered="goalId !== null"
            :goal="parents.findGoal(goalId)"
            @open-active="tab = 'active'"
            @clear="clear"
          />
        </template>
      </AppPagedList>
    </AppTabs>
  </AppPage>
</template>

<style>
.mv-projects {
  margin-top: var(--space-4);
}
</style>
