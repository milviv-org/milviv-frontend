<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { ArcElement, Chart, DoughnutController, type ChartOptions } from 'chart.js'
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'

import { useChartTheme } from './chart-theme'

Chart.register(ArcElement, DoughnutController)

/** Доли целого, не больше трёх-четырёх. В середине — главное число.
 *  Только картинка: подписи и числа долей родитель показывает рядом текстом. */
const { segments } = defineProps<{
  segments: readonly {
    readonly value: number
    readonly tone: 'success' | 'warning' | 'neutral'
  }[]
}>()

defineSlots<{ default(): unknown }>()

const theme = useChartTheme()
const motion = usePreferredReducedMotion()
const visible = computed(() => segments.filter(({ value }) => value > 0))

const data = computed(() => ({
  datasets: [
    {
      data: visible.value.map(({ value }) => value),
      backgroundColor: visible.value.map(({ tone }) => theme.value[tone]),
      borderWidth: 0,
      // Зазор отделяет соседей и без цвета. Одному сегменту он не нужен.
      spacing: visible.value.length > 1 ? 2 : 0,
    },
  ],
}))

const options = computed<ChartOptions<'doughnut'>>(() => ({
  cutout: '78%',
  events: [],
  animation: motion.value === 'reduce' ? false : { duration: 320 },
}))
</script>

<template>
  <div class="mv-ring">
    <Doughnut :data :options aria-hidden="true" />
    <div class="mv-ring__center"><slot /></div>
  </div>
</template>

<style>
.mv-ring {
  position: relative;
  flex: none;
  width: 132px;
  height: 132px;
}

.mv-ring__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
</style>
