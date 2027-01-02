<script setup lang="ts">
import { computed } from 'vue'

import type { IsoDate } from '@/shared/kernel/iso-date'

import type { CalendarDay } from '../../domain/calendar'
import { daysOf } from '@/shared/kernel/period'

import { fullWeeks } from '../../domain/period'
import { WEEKDAY_OPTIONS } from '../plan-text'
import MonthDay from './MonthDay.vue'

/** Сетка месяца. Чужие дни по краям видны, но не открываются. */
const { days } = defineProps<{
  days: readonly CalendarDay[]
  today: IsoDate
  opened: IsoDate | null
}>()
const emit = defineEmits<{ open: [date: IsoDate] }>()

const cells = computed(() => {
  const first = days[0]
  const last = days.at(-1)
  if (!first || !last) return []
  const own = new Map(days.map((day) => [day.date, day]))
  const weeks = fullWeeks({ from: first.date, to: last.date })
  return daysOf(weeks).map((date) => ({ date, day: own.get(date) }))
})
</script>

<template>
  <div class="mv-month">
    <span v-for="{ value, label } in WEEKDAY_OPTIONS" :key="value" class="mv-month__weekday">
      {{ label }}
    </span>
    <template v-for="{ date, day } in cells" :key="date">
      <MonthDay v-if="day" :day :today :is-opened="date === opened" @click="emit('open', date)" />
      <span v-else class="mv-month__outside" aria-hidden="true">
        <span class="mv-day-number">{{ Number(date.slice(8)) }}</span>
      </span>
    </template>
  </div>
</template>

<style>
.mv-month {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  container: mv-month / inline-size;
}

.mv-month__weekday {
  padding: var(--space-1) 0;
  color: var(--color-text-muted);
  font: var(--font-caption);
  text-align: center;
}

.mv-month__outside {
  padding: 6px 2px;
  color: var(--color-text-muted);
  text-align: center;
}

/* На широком экране дни сливаются в таблицу: линии — это просветы между ними. */
@media (width >= 768px) {
  .mv-month {
    gap: 1px;
    overflow: hidden;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-border);
  }

  .mv-month__weekday {
    padding: var(--space-2) 10px;
    background: var(--color-surface);
    text-align: left;
  }

  .mv-month__outside {
    padding: 5px;
    background: var(--color-bg);
    text-align: left;
  }
}
</style>
