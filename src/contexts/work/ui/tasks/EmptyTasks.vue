<script setup lang="ts">
import { computed } from 'vue'
import IconListChecks from '~icons/lucide/list-checks'
import IconPlus from '~icons/lucide/plus'

import { AppButton, AppEmptyState } from '@/shared/ui'

import { emptyFilterText, emptyTabText, type EmptyFilter } from './empty-tasks-text'
import type { StatusTab } from '../list-filters'
import { useWork } from '../work-injection'

const { tab, filter } = defineProps<{
  tab: StatusTab
  /** `null` — задачи отобраны только вкладкой. */
  filter: EmptyFilter | null
}>()

const emit = defineEmits<{ openActive: []; clear: [] }>()

const { editors } = useWork()
const view = computed(() => (filter ? emptyFilterText(tab, filter) : emptyTabText(tab)))
</script>

<template>
  <AppEmptyState :title="view.title" :text="view.text">
    <template #icon><IconListChecks /></template>
    <AppButton v-if="filter" @click="emit('clear')">Сбросить фильтры</AppButton>
    <AppButton v-else-if="tab === 'active' || tab === 'all'" @click="editors.tasks.create()">
      <IconPlus />Создать задачу
    </AppButton>
    <AppButton v-else @click="emit('openActive')">Открыть активные</AppButton>
  </AppEmptyState>
</template>
