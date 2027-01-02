<script setup lang="ts">
import { computed } from 'vue'

import { formatDate, formatDateTime } from '@/shared/text/dates'

import { defaultPoints } from '../../domain/difficulty'
import type { GoalRef, ProjectRef } from '../../domain/parents'
import type { Task } from '../../domain/task'
import { taskWhen } from './task-when'
// Второй <style src> с общим файлом Vue-плагин путает с первым, поэтому импорт.
import './task-card.css'

const { task } = defineProps<{
  task: Task
  project: ProjectRef | null
  goal: GoalRef | null
}>()

const due = computed(() => taskWhen(task).due)
const pointsNote = computed(() =>
  task.points === defaultPoints(task.difficulty) ? 'по сложности' : 'своё значение',
)
</script>

<template>
  <aside class="mv-summary" aria-label="Сведения о задаче">
    <dl class="mv-summary__list">
      <template v-if="task.completedAt">
        <dt>Выполнена</dt>
        <dd>{{ formatDateTime(task.completedAt) }}</dd>
      </template>
      <dt>Баллы</dt>
      <dd>
        {{ task.points }} <small>{{ pointsNote }}</small>
      </dd>
      <dt>Начало</dt>
      <dd>{{ task.startDate ? formatDate(task.startDate) : 'Не задано' }}</dd>
      <dt>Срок</dt>
      <dd class="mv-task__item" :data-due="due">
        {{ task.deadline ? formatDate(task.deadline) : 'Без срока' }}
      </dd>
      <dt>Напоминание</dt>
      <dd>{{ task.reminderAt ? formatDateTime(task.reminderAt) : 'Нет' }}</dd>
      <dt>Проект</dt>
      <dd>
        <RouterLink v-if="project" :to="{ name: 'project', params: { id: project.id } }">
          {{ project.title }}
        </RouterLink>
        <template v-else>Без проекта</template>
      </dd>
      <dt>Цель</dt>
      <dd>
        <RouterLink v-if="goal" :to="{ name: 'goal', params: { id: goal.id } }">
          {{ goal.title }}
        </RouterLink>
        <template v-else>Без цели</template>
      </dd>
    </dl>
  </aside>
</template>

<style src="../summary.css"></style>
