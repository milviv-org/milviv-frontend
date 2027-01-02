<script setup lang="ts">
import { onScopeDispose } from 'vue'

import GoalForm from './goals/GoalForm.vue'
import ProjectForm from './projects/ProjectForm.vue'
import TaskForm from './tasks/TaskForm.vue'
import { useWork } from './work-injection'

/** Место для форм. Каркас ставит его один раз, открывают формы через `editors`. */
const { tasks, projects, goals } = useWork().editors
const { request: task, isOpen: isTaskOpen } = tasks
const { request: project, isOpen: isProjectOpen } = projects
const { request: goal, isOpen: isGoalOpen } = goals

onScopeDispose(() => [tasks, projects, goals].forEach((editor) => editor.reset()))
</script>

<template>
  <TaskForm
    v-if="task"
    :key="task.id"
    v-model:open="isTaskOpen"
    :task="task.item"
    :initial="task.draft"
  />
  <ProjectForm
    v-if="project"
    :key="project.id"
    v-model:open="isProjectOpen"
    :project="project.item"
    :initial="project.draft"
  />
  <GoalForm
    v-if="goal"
    :key="goal.id"
    v-model:open="isGoalOpen"
    :goal="goal.item"
    :initial="goal.draft"
  />
</template>
