<script setup lang="ts">
import { usePreferredReducedMotion, useTransition } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import IconGem from '~icons/lucide/gem'

import { countOf, formatNumber } from '@/shared/text/number'

import { usePointsBalance } from './points-injection'

const { points } = usePointsBalance()

const isGrowing = ref(false)
watch(
  () => points.value,
  (next, previous) => {
    isGrowing.value = next !== null && previous !== null && next > previous
  },
)

/** Число досчитывает только при пополнении. Первая загрузка и списание видны сразу. */
const motion = usePreferredReducedMotion()
const animated = useTransition(() => points.value ?? 0, { duration: 600 })
const isCounting = computed(() => isGrowing.value && motion.value !== 'reduce')

const view = computed(() =>
  points.value === null
    ? { text: '—', label: 'Баланс пока неизвестен' }
    : {
        text: formatNumber(isCounting.value ? Math.round(animated.value) : points.value),
        label: `Баланс: ${countOf(points.value, ['балл', 'балла', 'баллов'])}`,
      },
)
</script>

<template>
  <span
    class="mv-points"
    role="status"
    :data-growing="isGrowing || undefined"
    :aria-label="view.label"
    @animationend="isGrowing = false"
  >
    <IconGem />
    <span class="mv-points__value">{{ view.text }}</span>
  </span>
</template>

<style>
.mv-points {
  --mv-icon-size: 16px;

  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 var(--space-3) 0 10px;
  border-radius: var(--radius-full);
  background: var(--color-surface-hover);
  font: var(--font-body-strong);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.mv-points .mv-icon {
  color: var(--difficulty-legendary);
}

.mv-points[data-growing] {
  animation: mv-points-bump 600ms var(--ease-spring);
}

@keyframes mv-points-bump {
  45% {
    transform: scale(calc(1 + 0.08 * var(--mv-motion)));
  }
}

.mv-points__value {
  min-width: 3ch;
  text-align: right;
}
</style>
