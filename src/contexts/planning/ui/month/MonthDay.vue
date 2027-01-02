<script setup lang="ts">
import { computed } from 'vue'
import IconDone from '~icons/lucide/circle-check'
import IconPlans from '~icons/lucide/clock'
import IconFlag from '~icons/lucide/flag'

import type { IsoDate } from '@/shared/kernel/iso-date'

import type { CalendarDay } from '../../domain/calendar'
import { dayLabel, plansText } from '../calendar-text'

const { day, today } = defineProps<{ day: CalendarDay; today: IsoDate; isOpened: boolean }>()
const emit = defineEmits<{ click: [] }>()

const MAX_DOTS = 4

const isPast = computed(() => day.date < today)
const dots = computed(() => day.taskDeadlines.slice(0, MAX_DOTS))
const moreDots = computed(() => day.taskDeadlines.length - dots.value.length)
const projects = computed(() => day.projectDeadlines.map(({ title }) => title).join(', '))
</script>

<template>
  <button
    type="button"
    class="mv-month-day"
    :aria-pressed="isOpened"
    :aria-label="dayLabel(day, today)"
    @click="emit('click')"
  >
    <span class="mv-day-number" :data-today="day.date === today || undefined">
      {{ Number(day.date.slice(8)) }}
    </span>
    <span v-if="day.plans.length" class="mv-month-day__line mv-month-day__plans">
      <IconPlans />
      <span class="mv-month-day__wide">{{ plansText(day.plans.length) }}</span>
      <span class="mv-month-day__narrow">{{ day.plans.length }}</span>
    </span>
    <span v-if="dots.length" class="mv-month-day__line">
      <i
        v-for="task in dots"
        :key="task.id"
        class="mv-due-dot"
        :data-level="task.difficulty"
        :data-overdue="isPast || undefined"
      />
      <template v-if="moreDots">+{{ moreDots }}</template>
    </span>
    <span v-if="day.completedTasks.length" class="mv-month-day__line mv-mark-done">
      <IconDone />{{ day.completedTasks.length }}
    </span>
    <span
      v-if="projects"
      class="mv-month-day__line mv-month-day__project"
      :class="{ 'mv-mark-overdue': isPast }"
    >
      <IconFlag /><span class="mv-month-day__wide">{{ projects }}</span>
    </span>
  </button>
</template>

<style>
.mv-month-day {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  min-width: 0;
  min-height: 68px;
  padding: 6px 2px;
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  text-align: left;
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard);
}

.mv-month-day:hover {
  background: var(--color-surface-hover);
}

.mv-month-day[aria-pressed='true'] {
  background: var(--color-accent-soft);
  box-shadow: inset 0 0 0 2px var(--color-accent);
}

.mv-month-day:focus-visible {
  outline-offset: -2px;
}

.mv-month-day__line {
  --mv-icon-size: 11px;

  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 2px 3px;
  max-width: 100%;
  color: var(--color-text-muted);
  font: 600 11px/14px var(--font-sans);
  font-variant-numeric: tabular-nums;
}

.mv-month-day__line.mv-mark-done {
  color: var(--color-success);
}

.mv-month-day__project {
  position: absolute;
  top: 5px;
  right: 3px;
  color: var(--color-text);
}

.mv-month-day__project.mv-mark-overdue {
  color: var(--color-danger);
}

@media (width < 768px) {
  .mv-month-day__wide {
    display: none;
  }

  .mv-month-day .mv-due-dot {
    width: 6px;
    height: 6px;
  }
}

@media (width >= 768px) {
  .mv-month-day {
    align-items: flex-start;
    gap: var(--space-1);
    min-height: 112px;
    padding: 5px 10px 8px;
    border-radius: 0;
  }

  .mv-month-day .mv-day-number {
    margin-left: -5px;
  }

  .mv-month-day__narrow {
    display: none;
  }

  .mv-month-day__line {
    --mv-icon-size: 14px;

    position: static;
    flex-wrap: nowrap;
    justify-content: flex-start;
    gap: var(--space-1);
    font: var(--font-caption);
  }

  .mv-month-day__wide {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Рядом с панелью дня клетки уже: слово «планов» не поместится. */
  @container mv-month (width < 700px) {
    .mv-month-day__plans .mv-month-day__wide {
      display: none;
    }

    .mv-month-day__plans .mv-month-day__narrow {
      display: inline;
    }
  }
}
</style>
