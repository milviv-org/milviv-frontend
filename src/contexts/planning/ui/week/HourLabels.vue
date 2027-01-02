<script setup lang="ts">
import { computed } from 'vue'

import { clockOf } from '../../domain/clock'
import type { TimeScale } from '../../domain/day-layout'

/** Подписи часов слева от шкалы. Высоту часа задаёт timeline.css. */
const { scale } = defineProps<{ scale: TimeScale }>()

const hours = computed(() =>
  Array.from({ length: scale.to - scale.from }, (_, index) => clockOf((scale.from + index) * 60)),
)
</script>

<template>
  <div class="mv-hours" aria-hidden="true">
    <span v-for="hour in hours" :key="hour">{{ hour }}</span>
  </div>
</template>

<style src="./timeline.css"></style>
