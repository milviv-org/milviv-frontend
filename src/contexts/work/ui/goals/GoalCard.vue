<script setup lang="ts">
import type { Goal } from '../../domain/goal'
import type { GoalProgress } from '../../domain/progress'
import GoalProgressView from './GoalProgressView.vue'

defineProps<{ goal: Goal; progress: GoalProgress }>()
</script>

<template>
  <li>
    <RouterLink class="mv-work-card mv-goal-card" :to="{ name: 'goal', params: { id: goal.id } }">
      <h3 class="mv-work-card__title">{{ goal.title }}</h3>
      <p v-if="goal.description" class="mv-work-card__note mv-goal-card__text">
        {{ goal.description }}
      </p>
      <GoalProgressView :progress />
    </RouterLink>
  </li>
</template>

<style src="../card-grid.css"></style>

<style>
.mv-goal-card__text {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

/* Карточки в ряду одной высоты: прогресс прижат к низу и стоит на одной линии. */
.mv-goal-card :is(.mv-work-progress, .mv-goal-empty) {
  margin-top: auto;
}
</style>
