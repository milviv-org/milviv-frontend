<script setup lang="ts">
import { onScopeDispose } from 'vue'

import TaskForm from './TaskForm.vue'
import { useWork } from './work-injection'

/** Место для формы задачи. Каркас ставит его один раз, открывают форму через `editor`. */
const { editor } = useWork()
const { request, isOpen } = editor

onScopeDispose(editor.reset)
</script>

<template>
  <TaskForm
    v-if="request"
    :key="request.id"
    v-model:open="isOpen"
    :task="request.task"
    :initial="request.draft"
  />
</template>
