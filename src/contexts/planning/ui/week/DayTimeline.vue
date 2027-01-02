<script setup lang="ts">
import { computed } from 'vue'
import IconRepeat from '~icons/lucide/repeat'

import type { IsoDate } from '@/shared/kernel/iso-date'
import { toLocalTime } from '@/shared/kernel/local-time'

import type { CalendarDay } from '../../domain/calendar'
import { minutesOf } from '../../domain/clock'
import { layoutDay, type DayBlock, type TimeScale } from '../../domain/day-layout'
import type { Plan } from '../../domain/plan'
import { dayLabel, plansText } from '../calendar-text'
import { timeText } from '../plan-text'

/** Планы одного дня на шкале времени. */
const { day, today, now, scale } = defineProps<{
  day: CalendarDay
  today: IsoDate
  now: Date
  scale: TimeScale
}>()
const emit = defineEmits<{ edit: [plan: Plan]; /** Не все планы поместились. */ open: [] }>()

const blocks = computed(() => layoutDay(day.plans))

/** День считаем по UTC, а часы у пользователя свои: когда дни не совпадают, линии нет. */
const nowHour = computed(() => {
  const { date, time } = toLocalTime(now)
  const hour = minutesOf(time) / 60
  const isVisible = date === day.date && date === today && hour >= scale.from && hour <= scale.to
  return isVisible ? hour - scale.from : null
})

/** Место блока. Размеры из этих чисел считает timeline.css. */
const placeOf = ({ from, to, slot, slots }: DayBlock) => ({
  '--from': from / 60 - scale.from,
  '--length': (to - from) / 60,
  '--slot': slot,
  '--slots': slots,
})

/** В низком блоке одна строка: название важнее времени окончания. */
const isShort = ({ from, to }: DayBlock) => to - from < 45

const labelOf = (plan: Plan) =>
  [plan.title, timeText(plan), plan.schedule.kind === 'weekly' && 'повторяется']
    .filter(Boolean)
    .join(', ')
</script>

<template>
  <div
    class="mv-timeline"
    role="group"
    :aria-label="dayLabel(day, today)"
    :style="{ '--hours': scale.to - scale.from }"
  >
    <span
      v-if="nowHour !== null"
      class="mv-timeline__now"
      :style="{ '--from': nowHour }"
      aria-hidden="true"
    />
    <template v-for="block in blocks" :key="block.kind === 'plan' ? block.plan.id : block.from">
      <button
        v-if="block.kind === 'plan'"
        type="button"
        class="mv-block"
        :style="placeOf(block)"
        :data-short="isShort(block) || undefined"
        :aria-label="labelOf(block.plan)"
        :title="block.plan.title"
        @click="emit('edit', block.plan)"
      >
        <span class="mv-block__time">
          {{ isShort(block) ? block.plan.timeFrom : timeText(block.plan)
          }}<IconRepeat v-if="block.plan.schedule.kind === 'weekly'" />
        </span>
        <span class="mv-block__title">{{ block.plan.title }}</span>
      </button>
      <button
        v-else
        type="button"
        class="mv-block mv-block--more"
        :style="placeOf(block)"
        :aria-label="`Ещё ${plansText(block.count)} — открыть день`"
        @click="emit('open')"
      >
        +{{ block.count }}
      </button>
    </template>
  </div>
</template>

<style src="./timeline.css"></style>
