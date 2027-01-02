<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { AppBadge, AppPagedList, AppSkeleton, AppTabs } from '@/shared/ui'

import type { ProjectStatus } from '../../domain/progress'
import StatCard from '../StatCard.vue'
import { useStatistics } from '../statistics-injection'
import { useStatisticsLoad } from '../use-statistics-load'
import ProgressRow from './ProgressRow.vue'

const TABS = [
  { value: 'ACTIVE', label: 'Активные', empty: 'Активных проектов нет.' },
  { value: 'COMPLETED', label: 'Завершённые', empty: 'Завершённых проектов нет.' },
  { value: 'CANCELLED', label: 'Отменённые', empty: 'Отменённых проектов нет.' },
  { value: 'ALL', label: 'Все', empty: 'Проектов пока нет.' },
] as const satisfies readonly { value: ProjectStatus | 'ALL'; label: string; empty: string }[]

const tab = ref<ProjectStatus | 'ALL'>('ACTIVE')
const page = ref(1)
watch(tab, () => {
  page.value = 1
})

const { progress } = useStatistics()
const { data, error, isLoading, reload } = useStatisticsLoad(
  () => ({ status: tab.value === 'ALL' ? null : tab.value, page: page.value }),
  progress.projects,
  ['workChanged'],
)
const empty = computed(() => TABS.find(({ value }) => value === tab.value)?.empty)
</script>

<template>
  <StatCard title="Прогресс проектов">
    <template #aside><span class="mv-stat__note">на сегодня</span></template>
    <AppTabs v-model="tab" :tabs="TABS" label="Проекты по статусу">
      <AppPagedList v-model:page="page" :data :error :loading="isLoading" @retry="reload">
        <template #default="{ items }">
          <ul class="mv-progress-list">
            <ProgressRow
              v-for="item in items"
              :key="item.id"
              :title="item.title"
              :to="{ name: 'project', params: { id: item.id } }"
              :progress="item.progress"
            >
              <AppBadge v-if="item.status === 'COMPLETED'" tone="success">Завершён</AppBadge>
              <AppBadge v-else-if="item.status === 'CANCELLED'">Отменён</AppBadge>
            </ProgressRow>
          </ul>
        </template>
        <template #skeleton><AppSkeleton class="mv-progress-wait" height="176px" /></template>
        <template #empty>
          <p class="mv-stat__note mv-progress-wait">{{ empty }}</p>
        </template>
      </AppPagedList>
    </AppTabs>
  </StatCard>
</template>

<style>
.mv-progress-wait {
  margin-top: var(--space-3);
}
</style>
