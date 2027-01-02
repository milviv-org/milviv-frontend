<script setup lang="ts">
import { usePreferredReducedMotion, useTransition } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import IconGem from '~icons/lucide/gem'

import { formatNumber } from '@/shared/text/number'

import { pointsText } from './reward-text'
import { useRewards } from './rewards-injection'

defineProps<{
  /** Крупное число на странице наград. */
  large?: boolean
}>()

const { points } = useRewards().balance

const isGrowing = ref(false)
/** Досчитывает от прежнего баланса к новому. Первая загрузка видна сразу. */
const isCounting = ref(false)
watch(
  () => points.value,
  (next, previous) => {
    isCounting.value = next !== null && previous !== null
    isGrowing.value = isCounting.value && Number(next) > Number(previous)
  },
)

const motion = usePreferredReducedMotion()
const animated = useTransition(() => points.value ?? 0, { duration: 600 })
const shown = computed(() =>
  isCounting.value && motion.value !== 'reduce' ? Math.round(animated.value) : points.value,
)
const label = computed(() =>
  points.value === null ? 'Баланс пока неизвестен' : `Баланс: ${pointsText(points.value)}`,
)
</script>

<template>
  <span
    class="mv-points"
    :class="{ 'mv-points--lg': large }"
    role="status"
    :data-growing="isGrowing || undefined"
    :aria-label="label"
    @animationend="isGrowing = false"
  >
    <IconGem />
    <span class="mv-points__value">{{ shown === null ? '—' : formatNumber(shown) }}</span>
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

.mv-points--lg {
  --mv-icon-size: 24px;

  gap: var(--space-2);
  height: auto;
  padding: 0;
  background: none;
  font: var(--font-display);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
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

.mv-points--lg .mv-points__value {
  text-align: left;
}
</style>
