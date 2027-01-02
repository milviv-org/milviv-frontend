<script setup lang="ts">
import { reactive } from 'vue'

import { AppInput, AppTextarea } from '@/shared/ui'

import type { Goal } from '../../domain/goal'
import type { GoalDraft } from '../../domain/goal-draft'
import { TITLE_MAX } from '../../domain/text-fields'
import EditorSheet from '../EditorSheet.vue'
import { useEditorForm } from '../use-editor-form'
import { useWork } from '../work-injection'

const { goal, initial } = defineProps<{
  /** `null` — создаём новую. */
  goal: Goal | null
  initial: GoalDraft
}>()

const open = defineModel<boolean>('open', { required: true })

const { goals, commands, editors } = useWork()

const draft = reactive({ ...initial })
const form = useEditorForm({
  open,
  values: () => ({ ...draft }),
  save: () => (goal ? commands.goals.update(goal, draft) : commands.goals.create(draft)),
  reload: goal && (async () => editors.goals.edit(await goals.get(goal.id))),
})
const { errors } = form
</script>

<template>
  <EditorSheet
    :form
    :title="goal ? 'Изменить цель' : 'Новая цель'"
    :action="goal ? 'Сохранить' : 'Создать цель'"
    :subject="`Цель «${goal?.title}»`"
  >
    <AppInput
      v-model="draft.title"
      label="Название"
      placeholder="Например: выучить английский"
      :max-length="TITLE_MAX"
      :error="errors.title"
    />
    <AppTextarea
      v-model="draft.description"
      label="Описание"
      placeholder="К чему идёте и как поймёте, что пришли"
      optional
      :error="errors.description"
    />
  </EditorSheet>
</template>
