<script setup lang="ts">
import { computed } from 'vue'

import type { IsoDate } from '@/shared/kernel/iso-date'

import type { CalendarDay } from '../../domain/calendar'
import { scaleOf } from '../../domain/day-layout'
import type { Plan } from '../../domain/plan'
import { dayLabel } from '../calendar-text'
import { WEEKDAY_OPTIONS } from '../plan-text'
import DayMarks from './DayMarks.vue'
import DayTimeline from './DayTimeline.vue'
import HourLabels from './HourLabels.vue'

/** Неделя колонками: сверху сроки и выполненное, ниже планы на шкале времени. */
const { days } = defineProps<{ days: readonly CalendarDay[]; today: IsoDate; now: Date }>()
const emit = defineEmits<{ open: [date: IsoDate]; edit: [plan: Plan] }>()

const scale = computed(() => scaleOf(days.flatMap(({ plans }) => plans)))
</script>

<template>
  <div class="mv-week">
    <span />
    <button
      v-for="(day, index) in days"
      :key="day.date"
      type="button"
      class="mv-week__day"
      :aria-label="dayLabel(day, today)"
      @click="emit('open', day.date)"
    >
      {{ WEEKDAY_OPTIONS[index]?.label }}
      <span class="mv-day-number" :data-today="day.date === today || undefined">
        {{ Number(day.date.slice(8)) }}
      </span>
    </button>
    <span class="mv-week__label">Сроки и выполнено</span>
    <DayMarks v-for="day in days" :key="day.date" class="mv-week__marks" :day :today />
    <HourLabels class="mv-week__hours" :scale />
    <DayTimeline
      v-for="day in days"
      :key="day.date"
      class="mv-week__timeline"
      :day
      :today
      :now
      :scale
      @open="emit('open', day.date)"
      @edit="emit('edit', $event)"
    />
  </div>
</template>

<style>
.mv-week {
  display: grid;
  grid-template-columns: 64px repeat(7, minmax(0, 1fr));
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: 0 0 0 1px var(--color-border);
}

.mv-week__day {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: var(--space-2);
  border: 0;
  border-left: 1px solid var(--color-border);
  background: none;
  color: var(--color-text-muted);
  font: var(--font-caption);
  cursor: pointer;
}

.mv-week__day:hover {
  background: var(--color-surface-hover);
}

.mv-week__day:focus-visible {
  outline-offset: -2px;
}

.mv-week__day .mv-day-number:not([data-today]) {
  color: var(--color-text);
}

.mv-week__label {
  padding: var(--space-2) var(--space-1) var(--space-2) 0;
  border-block: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font: 450 11px/14px var(--font-sans);
  text-align: right;
}

.mv-week__marks {
  padding: 6px var(--space-1);
  border: solid var(--color-border);
  border-width: 1px 0 1px 1px;
}

.mv-week :is(.mv-week__hours, .mv-week__timeline) {
  margin-top: var(--space-2);
}

.mv-week__timeline {
  border-left: 1px solid var(--color-border);
}
</style>
