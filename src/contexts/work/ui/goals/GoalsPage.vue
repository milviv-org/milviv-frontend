<script setup lang="ts">
import IconGoal from '~icons/lucide/goal'
import IconTarget from '~icons/lucide/target'

import { AppButton, AppEmptyState, AppPage, AppPagedList } from '@/shared/ui'

import CardGrid from '../CardGrid.vue'
import CardGridSkeleton from '../CardGridSkeleton.vue'
import CreateButton from '../CreateButton.vue'
import { useListFilters } from '../list-filters'
import { useWork } from '../work-injection'
import GoalCard from './GoalCard.vue'
import { useGoalList } from './use-goals'

const { editors } = useWork()
const { page } = useListFilters()
const { data, error, isLoading, reload } = useGoalList(() => page.value)
</script>

<template>
  <AppPage title="Цели" wide>
    <template #actions>
      <CreateButton label="Создать цель" @click="editors.goals.create()"><IconGoal /></CreateButton>
    </template>
    <AppPagedList v-model:page="page" :data :error :loading="isLoading" @retry="reload">
      <template #default="{ items }">
        <CardGrid label="Цели" :columns="3">
          <GoalCard v-for="{ goal, progress } in items" :key="goal.id" :goal :progress />
        </CardGrid>
      </template>
      <template #skeleton><CardGridSkeleton label="Загрузка целей" :columns="3" /></template>
      <template #empty>
        <AppEmptyState
          title="Пока нет целей"
          text="Цель — то, к чему вы идёте месяцами. Проекты и задачи, привязанные к ней, складываются в её прогресс."
        >
          <template #icon><IconTarget /></template>
          <AppButton @click="editors.goals.create()"><IconGoal />Создать цель</AppButton>
        </AppEmptyState>
      </template>
    </AppPagedList>
  </AppPage>
</template>
