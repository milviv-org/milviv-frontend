<script setup lang="ts">
import { shallowRef } from 'vue'

import { AppEditorSheet, useEditorForm } from '@/shared/ui'

import type { Task } from '../../domain/task'
import type { TaskDraft } from '../../domain/task-draft'
import { useParents } from '../use-parents'
import { useWork } from '../work-injection'
import TaskFields from './TaskFields.vue'

const { task, initial } = defineProps<{
  /** `null` — создаём новую. */
  task: Task | null
  initial: TaskDraft
}>()

const open = defineModel<boolean>('open', { required: true })

const { tasks, commands, editors } = useWork()
const parents = useParents()
const draft = shallowRef(initial)

/** Ошибка срока зависит ещё от начала и проекта: исправить можно любое из трёх. */
function values(): Record<keyof TaskDraft, unknown> {
  const { startDate, deadline, projectId } = draft.value
  return { ...draft.value, deadline: [startDate, deadline, projectId].join() }
}

const form = useEditorForm({
  open,
  values,
  save() {
    const project = parents.findProject(draft.value.projectId)
    return task
      ? commands.tasks.update(task, draft.value, project)
      : commands.tasks.create(draft.value, project)
  },
  reload: task && (async () => editors.tasks.edit(await tasks.get(task.id))),
})
const { errors } = form
</script>

<template>
  <AppEditorSheet
    :form
    :title="task ? 'Изменить задачу' : 'Новая задача'"
    :action="task ? 'Сохранить' : 'Создать задачу'"
    :subject="`Задачу «${task?.title}»`"
  >
    <TaskFields v-model="draft" :errors :parents />
  </AppEditorSheet>
</template>
