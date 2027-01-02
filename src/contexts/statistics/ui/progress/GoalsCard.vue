<script setup lang="ts">
import { ref } from 'vue'

import { countOf } from '@/shared/text/number'
import { AppPagedList, AppSkeleton } from '@/shared/ui'

import StatCard from '../StatCard.vue'
import { useStatistics } from '../statistics-injection'
import { useStatisticsLoad } from '../use-statistics-load'
import ProgressRow from './ProgressRow.vue'

const page = ref(1)

const { progress } = useStatistics()
const { data, error, isLoading, reload } = useStatisticsLoad(() => page.value, progress.goals, [
  'workChanged',
])

const projectsText = (count: number) =>
  count ? countOf(count, ['проект', 'проекта', 'проектов']) : 'Без проектов'
</script>

<template>
  <StatCard title="Прогресс целей">
    <template #aside><span class="mv-stat__note">на сегодня</span></template>
    <AppPagedList v-model:page="page" :data :error :loading="isLoading" @retry="reload">
      <template #default="{ items }">
        <ul class="mv-progress-list">
          <ProgressRow
            v-for="item in items"
            :key="item.id"
            :title="item.title"
            :to="{ name: 'goal', params: { id: item.id } }"
            :progress="item.progress"
          >
            {{ projectsText(item.projects) }}
          </ProgressRow>
        </ul>
      </template>
      <template #skeleton><AppSkeleton height="220px" /></template>
      <template #empty><p class="mv-stat__note">Целей пока нет.</p></template>
    </AppPagedList>
  </StatCard>
</template>
