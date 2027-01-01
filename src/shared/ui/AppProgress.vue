<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui'
import { computed } from 'vue'

const { done, total } = defineProps<{
  done: number
  total: number
  /** Что измеряем, для скринридера: «Выполнено задач». */
  label: string
  large?: boolean
}>()

/** От 0 до 1. Пустой проект — это 0, а не деление на ноль. */
const fraction = computed(() => (total > 0 ? Math.min(Math.max(done / total, 0), 1) : 0))
</script>

<template>
  <ProgressRoot
    class="mv-progress"
    :class="{ 'mv-progress--lg': large }"
    :model-value="Math.round(fraction * 100)"
    :aria-label="label"
  >
    <ProgressIndicator class="mv-progress__fill" :style="{ '--value': fraction }" />
  </ProgressRoot>
</template>

<style>
.mv-progress {
  position: relative;
  width: 100%;
  height: 6px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-surface-active);
}

.mv-progress--lg {
  height: 8px;
}

/* Сдвиг вместо ширины: браузеру не нужно пересчитывать раскладку. */
.mv-progress__fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--color-accent);
  transform: translateX(calc((var(--value) - 1) * 100%));
  transition:
    transform var(--duration-slow) var(--ease-standard),
    background-color var(--duration-base) var(--ease-standard);
}

.mv-progress__fill[data-state='complete'] {
  background: var(--color-success);
}
</style>
