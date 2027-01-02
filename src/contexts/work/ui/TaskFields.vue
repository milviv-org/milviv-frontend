<script setup lang="ts">
import { computed } from 'vue'

import { AppDatePicker, AppInput, AppSelect, AppTextarea } from '@/shared/ui'

import { TITLE_MAX, type TaskDraft } from '../domain/task-draft'
import DifficultyPicker from './DifficultyPicker.vue'
import { projectHint, projectOptions } from './parent-options'
import PointsField from './PointsField.vue'
import ReminderField from './ReminderField.vue'
import type { Parents } from './use-parents'

/** Поля формы. Проверкой и отправкой занимается TaskForm. */
const { parents } = defineProps<{
  errors: Partial<Record<keyof TaskDraft, string>>
  parents: Parents
}>()

const draft = defineModel<TaskDraft>({ required: true })

function field<Key extends keyof TaskDraft>(key: Key) {
  return computed<TaskDraft[Key]>({
    get: () => draft.value[key],
    set(value) {
      draft.value = { ...draft.value, [key]: value }
    },
  })
}

const title = field('title')
const description = field('description')
const difficulty = field('difficulty')
const customPoints = field('customPoints')
const startDate = field('startDate')
const deadline = field('deadline')
const reminderAt = field('reminderAt')
const projectId = field('projectId')
const goalId = field('goalId')

const project = computed(() => parents.findProject(projectId.value))
const projects = computed(() => projectOptions(parents.projects.value, projectId.value))
const goals = computed(() =>
  parents.goals.value.map((goal) => ({ value: goal.id, label: goal.title })),
)

const goalHint = computed(() => {
  const inherited = goalId.value ? null : parents.findGoal(project.value?.goalId ?? null)
  return inherited ? `Через проект задача уже входит в цель «${inherited.title}»` : undefined
})

const loadError = computed(() => (parents.error.value ? 'Список не загрузился' : undefined))
</script>

<template>
  <AppInput
    v-model="title"
    label="Название"
    placeholder="Например: прочитать главу учебника"
    :max-length="TITLE_MAX"
    :error="errors.title"
  />
  <AppTextarea
    v-model="description"
    label="Описание"
    placeholder="Что именно сделать и как понять, что готово"
    optional
    :error="errors.description"
  />
  <DifficultyPicker v-model="difficulty" />
  <PointsField v-model="customPoints" :difficulty :error="errors.customPoints" />
  <div class="mv-task-form__pair">
    <AppDatePicker
      v-model="startDate"
      label="Начало"
      placeholder="Не задано"
      optional
      :error="errors.startDate"
    />
    <AppDatePicker
      v-model="deadline"
      label="Срок"
      placeholder="Без срока"
      optional
      :error="errors.deadline"
    />
  </div>
  <ReminderField v-model="reminderAt" :error="errors.reminderAt" />
  <div class="mv-task-form__pair">
    <AppSelect
      v-model="projectId"
      label="Проект"
      placeholder="Без проекта"
      optional
      :options="projects"
      :hint="projectHint(project)"
      :error="errors.projectId ?? loadError"
    />
    <AppSelect
      v-model="goalId"
      label="Цель"
      placeholder="Без цели"
      optional
      :options="goals"
      :hint="goalHint"
      :error="errors.goalId ?? loadError"
    />
  </div>
</template>

<style>
.mv-task-form {
  display: contents;
}

.mv-task-form__pair {
  display: grid;
  gap: var(--space-5) var(--space-3);
}

@media (width >= 768px) {
  .mv-task-form__pair {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
