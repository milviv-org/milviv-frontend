<script setup lang="ts">
import { TooltipContent, TooltipPortal, TooltipRoot, TooltipTrigger } from 'reka-ui'

const { side = 'top' } = defineProps<{
  /** Одна строка. На сенсорном экране подсказки нет, поэтому смысл должен быть понятен и без неё. */
  text: string
  side?: 'top' | 'right' | 'bottom'
}>()
</script>

<template>
  <TooltipRoot>
    <TooltipTrigger as-child><slot /></TooltipTrigger>
    <TooltipPortal>
      <TooltipContent class="mv-tooltip" :side :side-offset="6" :collision-padding="8">
        {{ text }}
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
</template>

<style>
.mv-tooltip {
  z-index: var(--z-tooltip);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  background: var(--color-text);
  color: var(--color-bg);
  font: var(--font-caption);
  white-space: nowrap;
  pointer-events: none;
  animation: mv-fade-in var(--duration-fast) var(--ease-enter);
}

.mv-tooltip[data-state='closed'] {
  animation: mv-fade-out var(--duration-fast) var(--ease-exit);
}
</style>
