<script setup lang="ts">
import { computed } from 'vue'

import type { Summary } from '../../domain/summary'
import StatCard from '../StatCard.vue'
import StatNumber from '../StatNumber.vue'
import { formatDecimal, wordOf } from '../statistics-text'

const { reschedules } = defineProps<{ reschedules: Summary['reschedules'] }>()

const note = computed(() => {
  const { count, tasks } = reschedules
  if (!count) return 'Плановые даты не переносились'
  // Удалённые задачи сервер не считает, поэтому переносы бывают и без задач.
  return tasks ? `В среднем ${formatDecimal(count / tasks)} на задачу` : undefined
})
</script>

<template>
  <StatCard title="Переносы" :note>
    <div class="mv-reschedules">
      <StatNumber
        :value="reschedules.count"
        :text="`${wordOf(reschedules.count, ['перенос', 'переноса', 'переносов'])} плановой даты`"
      />
      <StatNumber
        :value="reschedules.tasks"
        :text="wordOf(reschedules.tasks, ['задача', 'задачи', 'задач'])"
      />
    </div>
  </StatCard>
</template>

<style>
.mv-reschedules {
  display: flex;
  gap: var(--space-6);
}
</style>
