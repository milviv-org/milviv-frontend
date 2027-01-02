<script setup lang="ts">
import { ref, shallowRef, useId } from 'vue'
import IconRefresh from '~icons/lucide/refresh-cw'

import { isAppError } from '@/shared/kernel/app-error'
import { errorText } from '@/shared/text/error-text'
import { AppButton, AppConfirm, AppSheet, toast } from '@/shared/ui'
import { useSubmit } from '@/shared/vue/use-submit'

import type { Task } from '../domain/task'
import type { TaskDraft } from '../domain/task-draft'
import TaskFields from './TaskFields.vue'
import { useParents } from './use-parents'
import { useWork } from './work-injection'

const { task, initial } = defineProps<{
  /** `null` — создаём новую. */
  task: Task | null
  initial: TaskDraft
}>()

const open = defineModel<boolean>('open', { required: true })

const { tasks, commands, editor } = useWork()
const parents = useParents()

const formId = useId()
const draft = shallowRef(initial)
const isOutdated = ref(false)
const isReloading = ref(false)

/** Ошибка срока зависит ещё от начала и проекта: исправить можно любое из трёх. */
function fieldValues(): Record<keyof TaskDraft, unknown> {
  const { startDate, deadline, projectId } = draft.value
  return { ...draft.value, deadline: [startDate, deadline, projectId].join() }
}

const { submit, isSubmitting, errors, formError } = useSubmit(fieldValues, async () => {
  const project = parents.findProject(draft.value.projectId)
  try {
    if (task) await commands.update(task, draft.value, project)
    else await commands.create(draft.value, project)
    open.value = false
  } catch (error) {
    if (!task || !isAppError(error, 'CONFLICT')) throw error
    isOutdated.value = true
  }
})

async function reload() {
  if (!task) return
  isReloading.value = true
  try {
    editor.edit(await tasks.get(task.id))
  } catch (error) {
    toast.show({ kind: 'error', title: 'Не удалось обновить задачу', text: errorText(error) })
  } finally {
    isReloading.value = false
  }
}
</script>

<template>
  <AppSheet
    v-model:open="open"
    :title="task ? 'Изменить задачу' : 'Новая задача'"
    :locked="isSubmitting"
  >
    <form :id="formId" class="mv-task-form" novalidate @submit.prevent="submit">
      <TaskFields v-model="draft" :errors :parents />
      <p v-if="formError" class="mv-field__error" role="alert">{{ errorText(formError) }}</p>
    </form>
    <template #footer>
      <AppButton :disabled="isSubmitting" @click="open = false">Отмена</AppButton>
      <AppButton variant="primary" type="submit" :form="formId" :loading="isSubmitting">
        {{ task ? 'Сохранить' : 'Создать задачу' }}
      </AppButton>
    </template>
  </AppSheet>
  <AppConfirm
    v-model:open="isOutdated"
    title="Данные изменились, пока вы редактировали"
    :text="`Задачу «${task?.title}» изменили в другом месте. Если обновить, ваши правки пропадут. Если остаться, их можно скопировать.`"
    action="Обновить и потерять правки"
    cancel="Остаться"
    :loading="isReloading"
    @confirm="reload"
  >
    <template #icon><IconRefresh /></template>
  </AppConfirm>
</template>
