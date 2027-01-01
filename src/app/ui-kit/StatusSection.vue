<script setup lang="ts">
import { ref } from 'vue'
import IconCircleAlert from '~icons/lucide/circle-alert'
import IconCircleCheck from '~icons/lucide/circle-check'
import IconTarget from '~icons/lucide/target'

import {
  AppBadge,
  AppButton,
  AppEmptyState,
  AppProgress,
  AppSkeleton,
  AppSpinner,
  AppTabs,
} from '@/shared/ui'

const TABS = [
  { value: 'active', label: 'Активные', count: 12 },
  { value: 'done', label: 'Выполненные', count: 47 },
  { value: 'overdue', label: 'Просроченные', disabled: true },
] as const

const tab = ref<(typeof TABS)[number]['value']>('active')
const done = ref(7)
</script>

<template>
  <section class="mv-kit__section">
    <h2 class="mv-h2">Состояния</h2>
    <div class="mv-kit__row">
      <AppBadge>Отменена</AppBadge>
      <AppBadge tone="accent">Активна</AppBadge>
      <AppBadge tone="success"><IconCircleCheck />Выполнена</AppBadge>
      <AppBadge tone="warning">Сегодня</AppBadge>
      <AppBadge tone="danger"><IconCircleAlert />Просрочена</AppBadge>
      <AppSpinner label="Загрузка" />
    </div>
    <div class="mv-kit__row">
      <AppProgress label="Выполнено задач" large :done :total="12" />
      <span class="mv-small mv-num">{{ done }} из 12 задач</span>
      <AppButton size="sm" @click="done = done === 12 ? 7 : 12">Переключить</AppButton>
    </div>
    <div role="status" aria-label="Загрузка задач">
      <AppSkeleton shape="text" width="60%" />
      <AppSkeleton shape="text" width="40%" />
    </div>
    <AppTabs v-model="tab" label="Задачи по статусу" :tabs="TABS">
      <AppEmptyState
        v-if="tab === 'active'"
        title="Пока нет целей"
        text="Цель — то, к чему вы идёте месяцами."
      >
        <template #icon><IconTarget /></template>
        <AppButton variant="primary">Создать цель</AppButton>
      </AppEmptyState>
      <p v-else class="mv-muted">Вторая вкладка</p>
    </AppTabs>
  </section>
</template>
