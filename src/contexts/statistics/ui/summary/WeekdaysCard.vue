<script setup lang="ts">
import { computed } from 'vue'

import { WEEKDAYS } from '@/shared/kernel/weekday'
import { WEEKDAY_NAMES } from '@/shared/text/weekday-names'
import { AppBarChart } from '@/shared/ui/charts'

import { busiestWeekday, type Summary } from '../../domain/summary'
import StatCard from '../StatCard.vue'
import { ON_WEEKDAY, tasksText } from '../statistics-text'

const { byWeekday } = defineProps<{ byWeekday: Summary['byWeekday'] }>()

const bars = computed(() =>
  WEEKDAYS.map((day) => ({
    label: WEEKDAY_NAMES[day].short,
    title: WEEKDAY_NAMES[day].full,
    value: byWeekday[day].completed,
    text: tasksText(byWeekday[day].completed),
  })),
)
const busiest = computed(() => busiestWeekday(byWeekday))
</script>

<template>
  <StatCard title="По дням недели">
    <template v-if="busiest" #aside>
      <span class="mv-stat__note">Чаще всего — {{ ON_WEEKDAY[busiest] }}</span>
    </template>
    <AppBarChart class="mv-weekdays" :bars label="Выполнено задач по дням недели" show-values />
  </StatCard>
</template>

<style>
.mv-weekdays {
  height: 140px;
}
</style>
