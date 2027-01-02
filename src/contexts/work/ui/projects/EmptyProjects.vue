<script setup lang="ts">
import { computed } from 'vue'
import IconFolderPlus from '~icons/lucide/folder-plus'
import IconFolder from '~icons/lucide/folder-kanban'

import { AppButton, AppEmptyState } from '@/shared/ui'

import type { GoalRef } from '../../domain/parents'
import type { StatusTab } from '../list-filters'
import { useWork } from '../work-injection'
import { emptyGoalText, emptyTabText } from './empty-projects-text'

const { tab, filtered, goal } = defineProps<{
  tab: StatusTab
  /** Выбрана цель. */
  filtered: boolean
  goal: GoalRef | null
}>()

const emit = defineEmits<{ openActive: []; clear: [] }>()

const { editors } = useWork()
const view = computed(() => (filtered ? emptyGoalText(tab, goal) : emptyTabText(tab)))
</script>

<template>
  <AppEmptyState :title="view.title" :text="view.text">
    <template #icon><IconFolder /></template>
    <AppButton v-if="filtered" @click="emit('clear')">Сбросить фильтр</AppButton>
    <AppButton v-else-if="tab === 'active' || tab === 'all'" @click="editors.projects.create()">
      <IconFolderPlus />Создать проект
    </AppButton>
    <AppButton v-else @click="emit('openActive')">Открыть активные</AppButton>
  </AppEmptyState>
</template>
