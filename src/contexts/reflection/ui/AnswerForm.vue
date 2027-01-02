<script setup lang="ts">
import { computed, ref, useId } from 'vue'

import { isAppError } from '@/shared/kernel/app-error'
import { errorText } from '@/shared/text/error-text'
import { AppButton, AppTextarea } from '@/shared/ui'
import { useSubmit } from '@/shared/vue/use-submit'

import type { Question } from '../domain/question'
import { ANSWER_MAX, filledAnswers, type TaskReflection } from '../domain/task-reflection'
import { useReflection } from './reflection-injection'

/** Ответы на вопросы задачи. Можно заполнить не все: оставшиеся спросим в другой раз. */
const { taskId, questions } = defineProps<{
  taskId: string
  /** Только те, на которые ещё не ответили. */
  questions: readonly Question[]
}>()

const emit = defineEmits<{
  saved: [reflection: TaskReflection]
  /** На часть вопросов уже ответили в другом месте. Введённое остаётся в форме. */
  outdated: []
}>()

defineSlots<{ actions?(): unknown }>()

const { commands } = useReflection()
const hintId = useId()

const texts = ref<Record<string, string>>({})
const drafts = computed(() =>
  questions.map(({ id }) => ({ questionId: id, text: texts.value[id] ?? '' })),
)
const isEmpty = computed(() => filledAnswers(drafts.value).length === 0)

const { submit, isSubmitting, formError } = useSubmit(
  () => ({}),
  async () => {
    if (isEmpty.value) return
    try {
      const reflection = await commands.answer(taskId, drafts.value)
      texts.value = {}
      emit('saved', reflection)
    } catch (error) {
      if (isAppError(error, 'CONFLICT')) emit('outdated')
      throw error
    }
  },
)

const message = computed(() => {
  if (!formError.value) return undefined
  return isAppError(formError.value, 'CONFLICT')
    ? 'На часть вопросов уже ответили в другом месте. Проверьте, что осталось, и сохраните ещё раз.'
    : errorText(formError.value)
})
</script>

<template>
  <form class="mv-answer-form" novalidate @submit.prevent="submit">
    <AppTextarea
      v-for="question in questions"
      :key="question.id"
      :model-value="texts[question.id] ?? ''"
      :label="question.text"
      placeholder="Пара слов — для себя"
      rows="2"
      :maxlength="ANSWER_MAX"
      :disabled="isSubmitting"
      @update:model-value="texts[question.id] = $event"
    />
    <p v-if="message" class="mv-field__error" role="alert">{{ message }}</p>
    <div class="mv-answer-form__foot">
      <AppButton
        type="submit"
        variant="primary"
        :disabled="isEmpty"
        :loading="isSubmitting"
        :aria-describedby="hintId"
      >
        Сохранить ответы
      </AppButton>
      <span :id="hintId" class="mv-answer-form__hint">Ответы нельзя будет изменить</span>
      <slot name="actions" />
    </div>
  </form>
</template>

<style>
.mv-answer-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.mv-answer-form__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
}

.mv-answer-form__hint {
  color: var(--color-text-muted);
  font: var(--font-small);
}

@media (width < 768px) {
  .mv-answer-form__foot {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
}
</style>
