<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import IconX from '~icons/lucide/x'

import type { IsoDate } from '@/shared/kernel/iso-date'
import { formatDayHeading } from '@/shared/text/dates'
import { AppDrawer, AppIconButton, AppSkeleton } from '@/shared/ui'

import type { CalendarDay } from '../../domain/calendar'
import DayDetails from './DayDetails.vue'

/** Всё об одном дне: рядом с месяцем на широком экране, поверх страницы на остальных. */
const { day, today } = defineProps<{
  /** `null` — панель закрыта. */
  day: CalendarDay | null
  today: IsoDate
  beside: boolean
  isLoading: boolean
}>()
const emit = defineEmits<{ close: [] }>()

/** Панель уезжает с экрана не сразу, и до конца в ней должен остаться прежний день. */
const shown = ref(day)
watch(
  () => day,
  (next) => {
    shown.value = next ?? shown.value
  },
)

const title = computed(() => (shown.value ? formatDayHeading(shown.value.date, today) : ''))
const isOpen = computed({
  get: () => day !== null,
  set: () => emit('close'),
})
</script>

<template>
  <aside v-if="beside && day" class="mv-day-panel" :aria-label="title">
    <header class="mv-day-panel__head">
      <h2 class="mv-h3">{{ title }}</h2>
      <AppIconButton label="Закрыть" size="sm" :tooltip="false" @click="emit('close')">
        <IconX />
      </AppIconButton>
    </header>
    <AppSkeleton v-if="isLoading" height="240px" />
    <DayDetails v-else :day :today />
  </aside>
  <AppDrawer v-else-if="!beside && shown" v-model:open="isOpen" :title>
    <AppSkeleton v-if="isLoading" height="240px" />
    <DayDetails v-else :day="shown" :today />
  </AppDrawer>
</template>

<style>
.mv-day-panel {
  position: sticky;
  top: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-height: calc(100dvh - 2 * var(--space-6));
  padding: var(--space-5);
  overflow-y: auto;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-1);
}

.mv-day-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}
</style>
