<script setup lang="ts">
import { computed, ref } from 'vue'
import IconTrash from '~icons/lucide/trash-2'

import {
  AppButton,
  AppEditorSheet,
  AppInput,
  AppTextarea,
  AppTimeSelect,
  useEditorForm,
} from '@/shared/ui'

import type { Plan } from '../../domain/plan'
import { TITLE_MAX, withStart, type PlanDraft } from '../../domain/plan-draft'
import { durationText } from '../plan-text'
import PlanRemovalConfirm from '../PlanRemovalConfirm.vue'
import { usePlanning } from '../planning-injection'
import { usePlanRemoval } from '../use-plan-removal'
import PlanSchedule from './PlanSchedule.vue'
import PlanTaskSelect from './PlanTaskSelect.vue'

const { plan, initial } = defineProps<{
  /** `null` — создаём новый. */
  plan: Plan | null
  initial: PlanDraft
}>()

const open = defineModel<boolean>('open', { required: true })

const { commands } = usePlanning()
const draft = ref(initial)

function field<Key extends keyof PlanDraft>(key: Key) {
  return computed<PlanDraft[Key]>({
    get: () => draft.value[key],
    set(value) {
      draft.value = { ...draft.value, [key]: value }
    },
  })
}

const title = field('title')
const description = field('description')
const timeTo = field('timeTo')
const taskId = field('taskId')
const timeFrom = computed({
  get: () => draft.value.timeFrom,
  set(time) {
    draft.value = withStart(draft.value, time)
  },
})

const form = useEditorForm({
  open,
  // Ошибка «конец раньше начала» исчезает, какое бы из двух полей ни исправили.
  values: () => ({ ...draft.value, timeTo: `${draft.value.timeFrom}–${draft.value.timeTo}` }),
  save: () => (plan ? commands.update(plan, draft.value) : commands.create(draft.value)),
  reload: null,
})
const { errors, isSubmitting } = form

const { itemActions, askRemove } = usePlanRemoval(() => (open.value = false))
</script>

<template>
  <AppEditorSheet
    :form
    :title="plan ? 'Изменить план' : 'Новый план'"
    :action="plan ? 'Сохранить' : 'Запланировать'"
  >
    <AppInput
      v-model="title"
      label="Название"
      placeholder="Например: английский"
      autocomplete="off"
      :max-length="TITLE_MAX"
      :error="errors.title"
    />
    <AppTextarea
      v-model="description"
      label="Описание"
      placeholder="Что сделать за это время"
      rows="2"
      optional
      :error="errors.description"
    />
    <PlanSchedule v-model="draft" :errors :created-on="plan?.createdOn ?? null" />
    <div class="mv-plan-time">
      <AppTimeSelect v-model="timeFrom" label="С" :error="errors.timeFrom" />
      <AppTimeSelect
        v-model="timeTo"
        label="До"
        :hint="durationText(draft)"
        :error="errors.timeTo"
      />
    </div>
    <PlanTaskSelect v-model="taskId" :error="errors.taskId" />
    <template v-if="plan" #extra>
      <AppButton
        class="mv-plan-remove"
        variant="ghost"
        :disabled="isSubmitting"
        @click="askRemove(plan)"
      >
        <IconTrash />Удалить план
      </AppButton>
    </template>
  </AppEditorSheet>
  <PlanRemovalConfirm :actions="itemActions" />
</template>

<style>
.mv-plan-time {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.mv-plan-remove {
  margin-right: auto;
  color: var(--color-danger);
}

/* На телефоне три кнопки в ряд не помещаются: редкая занимает свою строку. */
.mv-drawer__foot:has(.mv-plan-remove) {
  flex-wrap: wrap;
}

.mv-drawer__foot .mv-plan-remove {
  flex-basis: 100%;
}
</style>
