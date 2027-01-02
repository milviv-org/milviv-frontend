<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core'
import { BarElement, CategoryScale, Chart, LinearScale, Tooltip, type ChartOptions } from 'chart.js'
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'

import { tooltipOf, useChartTheme } from './chart-theme'
import { createValueLabels } from './value-labels'

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip)

/** Столбцы одного показателя. Высоту задаёт родитель. */
const { bars, showValues } = defineProps<{
  bars: readonly {
    /** Под столбцом, коротко. */
    readonly label: string
    /** В подсказке и для скринридера: «22 октября». */
    readonly title: string
    readonly value: number
    /** «3 задачи» */
    readonly text: string
    /** Выделить подпись: например, сегодняшний день. */
    readonly current?: boolean
  }[]
  /** Что показано: «Выполнено задач по дням». */
  label: string
  /** Числа прямо над столбцами. */
  showValues?: boolean
}>()

const LABELS_SPACE = 20

const theme = useChartTheme()
const motion = usePreferredReducedMotion()

const data = computed(() => ({
  labels: bars.map(({ label }) => label),
  datasets: [
    {
      data: bars.map(({ value }) => value),
      backgroundColor: theme.value.accent,
      hoverBackgroundColor: theme.value.accentHover,
      borderRadius: 4,
      maxBarThickness: 48,
      categoryPercentage: 1,
      barPercentage: 0.88,
    },
  ],
}))

const options = computed<ChartOptions<'bar'>>(() => ({
  maintainAspectRatio: false,
  animation: motion.value === 'reduce' ? false : { duration: 320 },
  // Столбцы растут снизу вверх, а вбок не ездят — в том числе когда меняется ширина.
  animations: { x: { duration: 0 }, width: { duration: 0 } },
  // Подсказка появляется над всей колонкой: попадать в тонкий столбец не нужно.
  interaction: { mode: 'index', intersect: false },
  layout: { padding: { top: showValues ? LABELS_SPACE : 0 } },
  plugins: {
    tooltip: {
      ...tooltipOf(theme.value),
      callbacks: {
        title: ([item]) => bars[item?.dataIndex ?? -1]?.title,
        label: ({ dataIndex }) => bars[dataIndex]?.text,
      },
    },
  },
  scales: {
    x: {
      border: { color: theme.value.border },
      grid: { display: false },
      ticks: {
        color: ({ tick }) => (bars[tick.value]?.current ? theme.value.accent : theme.value.muted),
        font: { family: theme.value.font, size: 11 },
        maxRotation: 0,
        autoSkipPadding: 12,
      },
    },
    y: { display: false, beginAtZero: true },
  },
}))

const plugins = computed(() => (showValues ? [createValueLabels(theme.value)] : []))
</script>

<template>
  <div class="mv-chart">
    <!-- Плагины Chart.js читает один раз, поэтому с новой темой график создаём заново. -->
    <Bar :key="theme.accent" :data :options :plugins aria-hidden="true" />
    <table class="mv-sr-only">
      <caption>
        {{
          label
        }}
      </caption>
      <tbody>
        <tr v-for="bar in bars" :key="bar.title">
          <th scope="row">{{ bar.title }}</th>
          <td>{{ bar.text }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style>
.mv-chart {
  position: relative;
  min-width: 0;
}
</style>
