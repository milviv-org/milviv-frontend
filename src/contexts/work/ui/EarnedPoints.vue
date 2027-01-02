<script setup lang="ts">
import IconGem from '~icons/lucide/gem'

import { earnedPoints } from './progress-text'

defineProps<{ points: number }>()
</script>

<template>
  <span class="mv-earned"><IconGem />{{ earnedPoints(points) }}</span>
</template>

<style>
.mv-earned {
  --mv-icon-size: 14px;

  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-text);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.mv-earned .mv-icon {
  color: var(--difficulty-legendary);
}
</style>
