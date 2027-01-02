<script setup lang="ts">
import { computed } from 'vue'

import type { IsoDate } from '@/shared/kernel/iso-date'
import { formatDayHeading } from '@/shared/text/dates'

import { isEmptyDay, type CalendarDay } from '../../domain/calendar'
import { scaleOf } from '../../domain/day-layout'
import type { Plan } from '../../domain/plan'
import { dayCounts, dayLabel } from '../calendar-text'
import { WEEKDAY_OPTIONS } from '../plan-text'
import DayMarks from './DayMarks.vue'
import DayTimeline from './DayTimeline.vue'
import HourLabels from './HourLabels.vue'

/** Неделя на телефоне: полоса дней и один день под ней. */
const { days, date } = defineProps<{
  days: readonly CalendarDay[]
  date: IsoDate
  today: IsoDate
  now: Date
}>()
const emit = defineEmits<{ select: [date: IsoDate]; open: [date: IsoDate]; edit: [plan: Plan] }>()

const selected = computed(() => days.find((day) => day.date === date))
const scale = computed(() => scaleOf(days.flatMap(({ plans }) => plans)))
</script>

<template>
  <div class="mv-strip">
    <button
      v-for="(day, index) in days"
      :key="day.date"
      type="button"
      class="mv-strip__day"
      :aria-pressed="day.date === date"
      :aria-label="dayLabel(day, today)"
      @click="emit('select', day.date)"
    >
      {{ WEEKDAY_OPTIONS[index]?.label }}
      <span class="mv-day-number" :data-today="day.date === today || undefined">
        {{ Number(day.date.slice(8)) }}
      </span>
      <span class="mv-strip__mark" :data-empty="isEmptyDay(day) || undefined" />
    </button>
  </div>
  <template v-if="selected">
    <div class="mv-one-day__head">
      <h3 class="mv-h3">{{ formatDayHeading(date, today) }}</h3>
      <span class="mv-small mv-muted">{{ dayCounts(selected) }}</span>
    </div>
    <DayMarks :day="selected" :today />
    <div class="mv-one-day">
      <HourLabels :scale />
      <DayTimeline
        :day="selected"
        :today
        :now
        :scale
        @open="emit('open', date)"
        @edit="emit('edit', $event)"
      />
    </div>
  </template>
</template>

<style>
.mv-strip {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--space-1);
}

.mv-strip__day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 0;
  border: 0;
  border-radius: var(--radius-md);
  background: none;
  color: var(--color-text-muted);
  font: var(--font-caption);
  cursor: pointer;
}

.mv-strip__day .mv-day-number:not([data-today]) {
  color: var(--color-text);
}

.mv-strip__day[aria-pressed='true'] {
  background: var(--color-accent-soft);
  box-shadow: inset 0 0 0 2px var(--color-accent);
}

.mv-strip__mark {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.mv-strip__mark[data-empty] {
  visibility: hidden;
}

.mv-one-day__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 var(--space-2);
  margin-top: var(--space-2);
}

.mv-one-day {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  padding-top: var(--space-3);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-one-day .mv-timeline {
  margin-right: var(--space-2);
}
</style>
