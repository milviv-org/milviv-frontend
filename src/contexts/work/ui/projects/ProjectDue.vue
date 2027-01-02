<script setup lang="ts">
import { computed } from 'vue'
import IconCalendar from '~icons/lucide/calendar'

import type { Project } from '../../domain/project'
import { projectDue } from './project-due'

const { project } = defineProps<{ project: Project }>()
const due = computed(() => projectDue(project))
</script>

<template>
  <span class="mv-project-due" :data-due="due.state"><IconCalendar />{{ due.text }}</span>
</template>

<style>
.mv-project-due {
  --mv-icon-size: 14px;

  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-project-due[data-due='today'] {
  color: var(--color-warning);
  font-weight: 600;
}

.mv-project-due[data-due='overdue'] {
  color: var(--color-danger);
  font-weight: 600;
}
</style>
