<script setup lang="ts">
import { ref, useId } from 'vue'

import { errorText } from '@/shared/text/error-text'
import { AppButton, AppSheet, AppTextarea } from '@/shared/ui'
import { useSubmit } from '@/shared/vue/use-submit'

import { QUESTION_MAX, type Question } from '../domain/question'
import { useReflection } from './reflection-injection'

const { question, existing } = defineProps<{
  /** `null` — добавляем новый. */
  question: Question | null
  existing: readonly Question[]
}>()

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ saved: [] }>()

const { commands } = useReflection()
const formId = useId()
const text = ref(question?.text ?? '')

const { submit, isSubmitting, errors, formError } = useSubmit(
  () => ({ text: text.value }),
  async () => {
    if (question) await commands.changeQuestion(question, text.value, existing)
    else await commands.addQuestion(text.value, existing)
    open.value = false
    emit('saved')
  },
)
</script>

<template>
  <AppSheet
    v-model:open="open"
    :title="question ? 'Изменить вопрос' : 'Новый вопрос'"
    :locked="isSubmitting"
  >
    <form :id="formId" novalidate @submit.prevent="submit">
      <AppTextarea
        v-model="text"
        label="Вопрос"
        rows="3"
        placeholder="Например: где я отвлекался и что меня отвлекло?"
        :max-length="QUESTION_MAX"
        :hint="
          question
            ? 'Новый текст увидят задачи, где на вопрос ещё не ответили. Данные ответы останутся под прежним текстом.'
            : undefined
        "
        :error="errors.text"
      />
      <p v-if="formError" class="mv-field__error" role="alert">{{ errorText(formError) }}</p>
    </form>
    <template #footer>
      <AppButton :disabled="isSubmitting" @click="open = false">Отмена</AppButton>
      <AppButton variant="primary" type="submit" :form="formId" :loading="isSubmitting">
        {{ question ? 'Сохранить' : 'Добавить' }}
      </AppButton>
    </template>
  </AppSheet>
</template>
