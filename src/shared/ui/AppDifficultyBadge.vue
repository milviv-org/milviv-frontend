<script setup lang="ts">
import IconSparkles from '~icons/lucide/sparkles'

import type { Difficulty } from '../kernel/difficulty'
import { DIFFICULTY_NAMES } from '../text/difficulty-names'
import AppBadge from './AppBadge.vue'

/** Уровень виден не только по цвету: есть слово и ступени, у легендарного — искра. */
defineProps<{ difficulty: Difficulty }>()
</script>

<template>
  <AppBadge class="mv-difficulty" :data-level="difficulty">
    <IconSparkles v-if="difficulty === 'LEGENDARY'" />
    <span v-else class="mv-pips" aria-hidden="true"><i v-for="step in 5" :key="step" /></span>
    {{ DIFFICULTY_NAMES[difficulty] }}
  </AppBadge>
</template>

<style>
.mv-badge.mv-difficulty {
  padding-left: 6px;
  background: var(--mv-level-soft);
  color: var(--mv-level);
}

.mv-difficulty[data-level='LEGENDARY'] {
  box-shadow: inset 0 0 0 1px var(--difficulty-legendary-glow);
}

.mv-pips {
  display: inline-flex;
  align-items: flex-end;
  gap: 1.5px;
  height: 10px;
}

/* --step — номер ступени. Закрашены те, что не выше уровня: clamp даёт 1 или 0,25. */
.mv-pips i {
  width: 2.5px;
  height: calc(1px + 1.8px * var(--step));
  border-radius: 1px;
  background: currentColor;
  opacity: clamp(0.25, var(--mv-level-steps) - var(--step) + 1, 1);
}

.mv-pips i:nth-child(1) {
  --step: 1;
}

.mv-pips i:nth-child(2) {
  --step: 2;
}

.mv-pips i:nth-child(3) {
  --step: 3;
}

.mv-pips i:nth-child(4) {
  --step: 4;
}

.mv-pips i:nth-child(5) {
  --step: 5;
}
</style>
