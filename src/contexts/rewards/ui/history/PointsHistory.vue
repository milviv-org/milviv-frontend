<script setup lang="ts">
import IconGem from '~icons/lucide/gem'

import { AppButton, AppEmptyState, AppPagedList, AppSkeleton } from '@/shared/ui'
import { useLoad } from '@/shared/vue/use-load'

import type { Reward } from '../../domain/reward'
import { useRewardsAddress } from '../rewards-address'
import { useRewards } from '../rewards-injection'
import { toHistoryDays } from './history-row'
import HistoryRowItem from './HistoryRowItem.vue'

/** Награды, которые видны сейчас. */
defineProps<{ rewards: readonly Reward[] }>()

const { history } = useRewards()
const { page } = useRewardsAddress()
const { data, error, isLoading, reload } = useLoad(
  () => page.value,
  (page, signal) => history.list(page, signal),
)
</script>

<template>
  <AppPagedList v-model:page="page" :data :error :loading="isLoading" @retry="reload">
    <template #default="{ items }">
      <section v-for="day in toHistoryDays(items, rewards)" :key="day.date" class="mv-history-day">
        <h3>{{ day.heading }}</h3>
        <ul>
          <HistoryRowItem v-for="row in day.rows" :key="row.id" :row />
        </ul>
      </section>
    </template>
    <template #skeleton>
      <AppSkeleton height="360px" role="status" aria-label="Загрузка истории" />
    </template>
    <template #empty>
      <AppEmptyState
        title="Пока нет записей"
        text="Здесь появятся баллы за выполненные задачи и траты на награды."
      >
        <template #icon><IconGem /></template>
        <AppButton :to="{ name: 'tasks' }">Открыть задачи</AppButton>
      </AppEmptyState>
    </template>
  </AppPagedList>
</template>

<style>
.mv-history-day h3 {
  margin-bottom: 6px;
  color: var(--color-text-muted);
  font: var(--font-caption);
}

.mv-history-day ul {
  margin: 0;
  padding: 0;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  list-style: none;
}
</style>
