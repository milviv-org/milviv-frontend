<script setup lang="ts">
import { computed, reactive } from 'vue'

import { AppDatePicker, AppInput, AppSelect, AppTextarea } from '@/shared/ui'

import type { Project } from '../../domain/project'
import type { ProjectDraft } from '../../domain/project-draft'
import { TITLE_MAX } from '../../domain/text-fields'
import EditorSheet from '../EditorSheet.vue'
import { useEditorForm } from '../use-editor-form'
import { useParents } from '../use-parents'
import { useWork } from '../work-injection'

const { project, initial } = defineProps<{
  /** `null` — создаём новый. */
  project: Project | null
  initial: ProjectDraft
}>()

const open = defineModel<boolean>('open', { required: true })

const { projects, commands, editors } = useWork()
const parents = useParents()
const goals = computed(() =>
  parents.goals.value.map(({ id, title }) => ({ value: id, label: title })),
)

const draft = reactive({ ...initial })
const form = useEditorForm({
  open,
  values: () => ({ ...draft }),
  save: () =>
    project ? commands.projects.update(project, draft) : commands.projects.create(draft),
  reload: project && (async () => editors.projects.edit(await projects.get(project.id))),
})
const { errors } = form
</script>

<template>
  <EditorSheet
    :form
    :title="project ? 'Изменить проект' : 'Новый проект'"
    :action="project ? 'Сохранить' : 'Создать проект'"
    :subject="`Проект «${project?.title}»`"
  >
    <AppInput
      v-model="draft.title"
      label="Название"
      placeholder="Например: разговорная практика"
      :max-length="TITLE_MAX"
      :error="errors.title"
    />
    <AppTextarea
      v-model="draft.description"
      label="Описание"
      placeholder="Чего хотите добиться и как поймёте, что проект готов"
      optional
      :error="errors.description"
    />
    <AppDatePicker
      v-model="draft.deadline"
      label="Срок"
      placeholder="Без срока"
      optional
      :error="errors.deadline"
    />
    <AppSelect
      v-model="draft.goalId"
      label="Цель"
      placeholder="Без цели"
      optional
      :options="goals"
      :error="errors.goalId ?? (parents.error.value ? 'Список не загрузился' : undefined)"
    />
  </EditorSheet>
</template>
