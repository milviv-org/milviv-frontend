<script setup lang="ts">
import { computed } from 'vue'

import { DIFFICULTIES } from '@/shared/kernel/difficulty'
import { AppDifficultyBadge } from '@/shared/ui'

import type { Summary } from '../../domain/summary'
import StatBar from '../StatBar.vue'
import StatCard from '../StatCard.vue'
import { pointsText } from '../statistics-text'

const { byDifficulty } = defineProps<{ byDifficulty: Summary['byDifficulty'] }>()

const levels = computed(() => DIFFICULTIES.map((level) => ({ level, ...byDifficulty[level] })))
const max = computed(() => Math.max(...levels.value.map(({ completed }) => completed)))
</script>

<template>
  <StatCard title="По сложности">
    <ul class="mv-stat-bars">
      <StatBar
        v-for="{ level, completed, points } in levels"
        :key="level"
        :data-level="level"
        :value="completed"
        :max
      >
        <template #label><AppDifficultyBadge :difficulty="level" /></template>
        <strong>{{ completed }}</strong> · {{ pointsText(points) }}
      </StatBar>
    </ul>
  </StatCard>
</template>
