<script setup lang="ts">
import { computed } from 'vue'

import { AppButton, AppLoadError, AppSection } from '@/shared/ui'

import { pointsToday } from '../../domain/today'
import EarnedPoints from '../EarnedPoints.vue'
import TaskList from '../tasks/TaskList.vue'
import TaskListSkeleton from '../tasks/TaskListSkeleton.vue'
import { useParents } from '../use-parents'
import { useMoveToToday } from './use-move-to-today'
import type { TodayWorkState } from './use-today-work'

/** Задачи экрана «Сегодня»: со сроком, просроченные и уже выполненные. */
const { state } = defineProps<{ state: TodayWorkState }>()

const parents = useParents()
const { busyId, move } = useMoveToToday(state.today)

const error = computed(() => state.error.value)
const work = computed(() => state.data.value)
</script>

<template>
  <div class="mv-today-tasks">
    <AppSection title="Задачи на сегодня">
      <AppLoadError v-if="error" :error @retry="state.reload" />
      <TaskListSkeleton v-else-if="!work" />
      <TaskList
        v-else-if="work.due.length"
        :tasks="work.due"
        :parents
        label="Задачи на сегодня"
        within="today"
      />
      <p v-else class="mv-muted">Задач со сроком на сегодня нет.</p>
    </AppSection>
    <template v-if="work && !error">
      <AppSection
        v-if="work.overdue.length"
        title="Просрочено"
        hint="Перенесите на сегодня или отмените, если уже неактуально."
      >
        <TaskList :tasks="work.overdue" :parents label="Просроченные задачи" within="today">
          <template #action="{ task }">
            <AppButton
              size="sm"
              :loading="busyId === task.id"
              @click="move(task, parents.findProject(task.projectId))"
            >
              Перенести на сегодня
            </AppButton>
          </template>
        </TaskList>
      </AppSection>
      <AppSection v-if="work.completed.length" title="Выполнено сегодня">
        <template #action><EarnedPoints :points="pointsToday(work)" /></template>
        <TaskList
          :tasks="work.completed"
          :parents
          label="Выполненные сегодня задачи"
          within="done-today"
        />
      </AppSection>
    </template>
  </div>
</template>

<style>
.mv-today-tasks {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}
</style>
