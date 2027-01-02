<script setup lang="ts">
import { computed } from 'vue'
import IconPlan from '~icons/lucide/calendar-plus'
import IconRight from '~icons/lucide/chevron-right'
import IconRepeat from '~icons/lucide/repeat'
import IconTrash from '~icons/lucide/trash-2'

import { todayUtc } from '@/shared/kernel/iso-date'
import { AppButton, AppIconButton, AppLoadError, AppSection, AppSkeleton } from '@/shared/ui'

import { scheduleText, timeText } from './plan-text'
import { usePlanning } from './planning-injection'
import PlanRemovalConfirm from './PlanRemovalConfirm.vue'
import { usePlanningLoad } from './use-planning-load'
import { usePlanRemoval } from './use-plan-removal'

/** Раздел «Планы задачи» на её странице. У закрытой задачи планы можно только удалить. */
const { taskId, taskTitle, status } = defineProps<{
  taskId: string
  taskTitle: string
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
}>()

const { plans, editor } = usePlanning()
const { data, error, reload } = usePlanningLoad(() => taskId, plans.ofTask, ['plansChanged'])
const { itemActions, askRemove } = usePlanRemoval()

const today = todayUtc()
const isActive = computed(() => status === 'ACTIVE')
const isNeeded = computed(() => isActive.value || error.value || data.value?.length)
</script>

<template>
  <AppSection v-if="isNeeded" title="Планы задачи">
    <template v-if="isActive" #action>
      <AppButton size="sm" @click="editor.create({ taskId, title: taskTitle, date: today })">
        <IconPlan />Запланировать
      </AppButton>
    </template>
    <AppLoadError v-if="error" :error @retry="reload" />
    <AppSkeleton v-else-if="!data" height="68px" />
    <p v-else-if="!data.length" class="mv-task-plan mv-muted">
      Время под задачу ещё не запланировано.
    </p>
    <ul v-else class="mv-task-plans">
      <li v-for="plan in data" :key="plan.id" class="mv-task-plan">
        <span class="mv-task-plan__time">{{ timeText(plan) }}</span>
        <span class="mv-task-plan__body">
          <button
            v-if="isActive"
            type="button"
            class="mv-task-plan__open"
            :aria-label="`Изменить план: ${plan.title}`"
            @click="editor.edit(plan)"
          >
            {{ plan.title }}
          </button>
          <template v-else>{{ plan.title }}</template>
          <span class="mv-task-plan__when">
            <template v-if="plan.schedule.kind === 'weekly'">
              <IconRepeat /><span class="mv-sr-only">Повторяется: </span>
            </template>
            {{ scheduleText(plan, today) }}
          </span>
        </span>
        <IconRight v-if="isActive" class="mv-muted" />
        <AppIconButton v-else :label="`Удалить план: ${plan.title}`" @click="askRemove(plan)">
          <IconTrash />
        </AppIconButton>
      </li>
    </ul>
  </AppSection>
  <PlanRemovalConfirm :actions="itemActions" />
</template>

<style>
.mv-task-plans {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.mv-task-plan {
  --mv-icon-size: 16px;

  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-task-plan:has(.mv-task-plan__open:hover) {
  background: var(--color-surface-hover);
}

.mv-task-plan__time {
  flex: none;
  font: var(--font-body-strong);
  font-variant-numeric: tabular-nums;
}

.mv-task-plan__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
}

.mv-task-plan__open {
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

/* Нажимается вся карточка. */
.mv-task-plan__open::after {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-lg);
  content: '';
}

.mv-task-plan__open:focus-visible {
  outline: none;
}

.mv-task-plan__open:focus-visible::after {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

.mv-task-plan__when {
  --mv-icon-size: 14px;

  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text-muted);
  font: var(--font-small);
}
</style>
