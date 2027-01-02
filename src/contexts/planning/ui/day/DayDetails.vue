<script setup lang="ts">
import { computed } from 'vue'
import IconEmpty from '~icons/lucide/calendar'
import IconPlan from '~icons/lucide/calendar-plus'
import IconDone from '~icons/lucide/circle-check'
import IconPlans from '~icons/lucide/clock'
import IconFlag from '~icons/lucide/flag'
import IconDeadline from '~icons/lucide/hourglass'
import IconRepeat from '~icons/lucide/repeat'

import type { IsoDate } from '@/shared/kernel/iso-date'
import { AppButton, AppEmptyState, useItemActions } from '@/shared/ui'

import { isEmptyDay, type CalendarDay } from '../../domain/calendar'
import { dayCounts, overdueText } from '../calendar-text'
import { timeText } from '../plan-text'
import { usePlanning } from '../planning-injection'
import DayGroup from './DayGroup.vue'
import DayTask from './DayTask.vue'

const { day, today } = defineProps<{ day: CalendarDay; today: IsoDate }>()

const { editor, completeTask } = usePlanning()
const { busyId, run } = useItemActions()

const late = computed(() => overdueText(day.date, today))
const complete = (id: string) => run(id, () => completeTask(id), 'Не удалось выполнить задачу')
</script>

<template>
  <AppEmptyState
    v-if="isEmptyDay(day)"
    title="На этот день ничего нет"
    text="Нет планов, сроков и выполненных задач."
  >
    <template #icon><IconEmpty /></template>
  </AppEmptyState>
  <template v-else>
    <p class="mv-small mv-muted">{{ dayCounts(day) }}</p>
    <DayGroup title="Планы" empty="Планов нет" :items="day.plans">
      <template #icon><IconPlans /></template>
      <template #default="{ item }">
        <button type="button" class="mv-day-item" @click="editor.edit(item)">
          <span class="mv-day-item__time">{{ timeText(item) }}</span>
          <span class="mv-day-item__body">{{ item.title }}</span>
          <template v-if="item.schedule.kind === 'weekly'">
            <IconRepeat class="mv-muted" /><span class="mv-sr-only">повторяется</span>
          </template>
        </button>
      </template>
    </DayGroup>
    <DayGroup title="Сроки задач" empty="Сроков задач нет" :items="day.taskDeadlines">
      <template #icon><IconDeadline /></template>
      <template #default="{ item }">
        <DayTask :task="item" :late :busy="busyId === item.id" @complete="complete(item.id)" />
      </template>
    </DayGroup>
    <DayGroup title="Выполнено" empty="Ничего не выполнено" :items="day.completedTasks">
      <template #icon><IconDone class="mv-mark-done" /></template>
      <template #default="{ item }"><DayTask :task="item" done /></template>
    </DayGroup>
    <DayGroup title="Сроки проектов" empty="Сроков проектов нет" :items="day.projectDeadlines">
      <template #icon><IconFlag /></template>
      <template #default="{ item }">
        <RouterLink class="mv-day-item" :to="{ name: 'project', params: { id: item.id } }">
          <span class="mv-day-item__body">
            {{ item.title }}
            <span v-if="late" class="mv-small mv-mark-overdue">{{ late }}</span>
          </span>
        </RouterLink>
      </template>
    </DayGroup>
  </template>
  <AppButton block @click="editor.create({ date: day.date })">
    <IconPlan />Запланировать на этот день
  </AppButton>
</template>

<style src="./day-item.css"></style>
