<script setup lang="ts">
import IconListChecks from '~icons/lucide/list-checks'
import IconPlus from '~icons/lucide/plus'

import { AppButton, AppEmptyState, AppPagedList, AppSection } from '@/shared/ui'

import { useListFilters } from '../list-filters'
import TaskList from '../tasks/TaskList.vue'
import TaskListSkeleton from '../tasks/TaskListSkeleton.vue'
import { useTaskList } from '../tasks/use-task-list'
import type { Parents } from '../use-parents'
import { useWork } from '../work-injection'

const { goalId } = defineProps<{ goalId: string; parents: Parents }>()

const { editors } = useWork()
const { page } = useListFilters()
const { data, error, isLoading, reload } = useTaskList(() => ({
  filter: { status: null, projectId: null, goalId, text: null },
  page: page.value,
}))
</script>

<template>
  <AppSection title="Задачи цели" hint="Привязаны к цели напрямую. Остальные — внутри проектов.">
    <template #action>
      <AppButton @click="editors.tasks.create({ goalId })"><IconPlus />Добавить задачу</AppButton>
    </template>
    <AppPagedList v-model:page="page" :data :error :loading="isLoading" @retry="reload">
      <template #default="{ items }">
        <TaskList :tasks="items" :parents label="Задачи цели" within="goal" />
      </template>
      <template #skeleton><TaskListSkeleton /></template>
      <template #empty>
        <AppEmptyState
          title="Задач напрямую пока нет"
          text="Здесь будут разовые шаги к цели вне проектов: например, «Найти языкового партнёра»."
        >
          <template #icon><IconListChecks /></template>
        </AppEmptyState>
      </template>
    </AppPagedList>
  </AppSection>
</template>
