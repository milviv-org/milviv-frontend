<script setup lang="ts">
import { computed } from 'vue'
import IconDone from '~icons/lucide/circle-check'
import IconFlag from '~icons/lucide/flag'

import type { IsoDate } from '@/shared/kernel/iso-date'

import type { CalendarDay } from '../../domain/calendar'

/** Сроки и выполненное за день — то, у чего нет часов. */
const { day, today } = defineProps<{ day: CalendarDay; today: IsoDate }>()

const isPast = computed(() => day.date < today)
const names = computed(() =>
  isPast.value
    ? { task: 'Просрочена задача', project: 'Просрочен проект' }
    : { task: 'Срок задачи', project: 'Срок проекта' },
)
</script>

<template>
  <div class="mv-marks">
    <RouterLink
      v-for="project in day.projectDeadlines"
      :key="project.id"
      class="mv-mark mv-mark--project"
      :data-overdue="isPast || undefined"
      :to="{ name: 'project', params: { id: project.id } }"
      :aria-label="`${names.project}: ${project.title}`"
      :title="project.title"
    >
      <IconFlag /><span>{{ project.title }}</span>
    </RouterLink>
    <RouterLink
      v-for="task in day.taskDeadlines"
      :key="task.id"
      class="mv-mark"
      :data-overdue="isPast || undefined"
      :to="{ name: 'task', params: { id: task.id } }"
      :aria-label="`${names.task}: ${task.title}`"
      :title="task.title"
    >
      <i class="mv-due-dot" :data-level="task.difficulty" :data-overdue="isPast || undefined" />
      <span>{{ task.title }}</span>
    </RouterLink>
    <RouterLink
      v-for="task in day.completedTasks"
      :key="task.id"
      class="mv-mark mv-mark--done"
      :to="{ name: 'task', params: { id: task.id } }"
      :aria-label="`Выполнено: ${task.title}`"
      :title="task.title"
    >
      <IconDone class="mv-mark-done" /><span>{{ task.title }}</span>
    </RouterLink>
  </div>
</template>

<style>
.mv-marks {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.mv-mark {
  --mv-icon-size: 12px;

  display: flex;
  align-items: center;
  gap: 5px;
  min-height: 22px;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  background: var(--color-surface-hover);
  color: var(--color-text);
  font: 450 12px/16px var(--font-sans);
}

.mv-mark > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mv-mark:hover {
  background: var(--color-surface-active);
  color: var(--color-text);
  text-decoration: none;
}

.mv-mark--project {
  font-weight: 600;
}

.mv-mark--done {
  color: var(--color-text-muted);
}

.mv-mark[data-overdue] {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

@media (width < 768px) {
  .mv-mark {
    --mv-icon-size: 16px;

    min-height: var(--touch-target);
    padding: 6px 12px;
    border-radius: var(--radius-md);
    font-size: 14px;
  }
}
</style>
