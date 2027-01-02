<script setup lang="ts">
import { computed, ref, useId } from 'vue'

import { errorText } from '@/shared/text/error-text'
import { AppButton, AppCheckbox, AppLoadError, AppSheet, AppSkeleton } from '@/shared/ui'
import { useLoad } from '@/shared/vue/use-load'
import { useSubmit } from '@/shared/vue/use-submit'

import type { Question } from '../domain/question'
import type { TaskReflection } from '../domain/task-reflection'
import QuestionChoices from './QuestionChoices.vue'
import { useReflection } from './reflection-injection'

/** Какие вопросы задать после выполнения задачи. Снять все — отключить рефлексию. */
const { taskId, selected } = defineProps<{
  taskId: string
  /** Набор на момент открытия окна. */
  selected: readonly Question[]
}>()

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ saved: [reflection: TaskReflection] }>()

const { questions, commands } = useReflection()
const { data, error, reload } = useLoad(
  () => null,
  (_params, signal) => questions.list(signal),
)

const chosen = ref<readonly string[]>(selected.map(({ id }) => id))
const isEnabled = ref(chosen.value.length > 0)

const standard = computed(() => data.value?.filter(({ isStandard }) => isStandard) ?? [])
const own = computed(() => data.value?.filter(({ isStandard }) => !isStandard) ?? [])

function toggle(enabled: boolean) {
  isEnabled.value = enabled
  // Включили с пустым набором — предлагаем стандартный, как у новой задачи.
  if (enabled && chosen.value.length === 0) chosen.value = standard.value.map(({ id }) => id)
}

const formId = useId()
const { submit, isSubmitting, formError } = useSubmit(
  () => ({}),
  async () => {
    // Порядок — как в списке, а не в котором отмечали. Удалённые вопросы заодно отпадают.
    const all = data.value ?? []
    const ids = all.map(({ id }) => id).filter((id) => chosen.value.includes(id))
    emit('saved', await commands.chooseQuestions(taskId, isEnabled.value ? ids : []))
    open.value = false
  },
)
</script>

<template>
  <AppSheet v-model:open="open" title="Вопросы рефлексии" :locked="isSubmitting">
    <AppLoadError v-if="error" :error @retry="reload" />
    <AppSkeleton v-else-if="!data" height="220px" />
    <form v-else :id="formId" class="mv-picker" novalidate @submit.prevent="submit">
      <p class="mv-muted">
        Данные ответы сохранятся вместе с текстом вопроса. Новый вопрос можно добавить и после
        выполнения задачи — и ответить на него.
      </p>
      <AppCheckbox
        :model-value="isEnabled"
        label="Задавать вопросы после выполнения"
        description="Снимите отметку, если эту задачу разбирать не нужно"
        @update:model-value="toggle"
      />
      <QuestionChoices
        v-model="chosen"
        title="Стандартные"
        :questions="standard"
        :disabled="!isEnabled"
      />
      <QuestionChoices
        v-if="own.length"
        v-model="chosen"
        title="Мои вопросы"
        :questions="own"
        :disabled="!isEnabled"
      />
      <p class="mv-field__hint">
        Свои вопросы добавляются и меняются в
        <RouterLink :to="{ name: 'reflection-questions' }">Настройках</RouterLink>.
      </p>
      <p v-if="formError" class="mv-field__error" role="alert">{{ errorText(formError) }}</p>
    </form>
    <template #footer>
      <AppButton :disabled="isSubmitting" @click="open = false">Отмена</AppButton>
      <AppButton
        variant="primary"
        type="submit"
        :form="formId"
        :disabled="!data"
        :loading="isSubmitting"
      >
        Сохранить
      </AppButton>
    </template>
  </AppSheet>
</template>

<style>
.mv-picker {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}
</style>
