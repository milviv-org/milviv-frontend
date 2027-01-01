<script setup lang="ts">
import IconSparkles from '~icons/lucide/sparkles'

import { AppBadge } from '@/shared/ui'

import type { Difficulty } from '../domain/difficulty'
import { DIFFICULTY_NAMES } from './difficulty-names'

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

<style src="./difficulty.css"></style>
