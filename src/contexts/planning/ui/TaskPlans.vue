<script setup lang="ts">
import { computed } from 'vue'
import IconPlan from '~icons/lucide/calendar-plus'
import IconRight from '~icons/lucide/chevron-right'
import IconTrash from '~icons/lucide/trash-2'

import { todayUtc } from '@/shared/kernel/iso-date'
import { AppButton, AppIconButton, AppLoadError, AppSection, AppSkeleton } from '@/shared/ui'

import { scheduleText } from './plan-text'
import PlanCard from './PlanCard.vue'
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
    <p v-else-if="!data.length" class="mv-muted">Время под задачу ещё не запланировано.</p>
    <ul v-else class="mv-plan-list">
      <PlanCard
        v-for="plan in data"
        :key="plan.id"
        :plan
        :when="scheduleText(plan, today)"
        :editable="isActive"
      >
        <template #end>
          <IconRight v-if="isActive" class="mv-muted" />
          <AppIconButton v-else :label="`Удалить план: ${plan.title}`" @click="askRemove(plan)">
            <IconTrash />
          </AppIconButton>
        </template>
      </PlanCard>
    </ul>
  </AppSection>
  <PlanRemovalConfirm :actions="itemActions" />
</template>
