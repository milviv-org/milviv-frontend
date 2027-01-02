<script setup lang="ts">
import IconPencil from '~icons/lucide/pencil'
import IconQuestion from '~icons/lucide/message-circle-question-mark'
import IconTrash from '~icons/lucide/trash-2'

import { formatMoment } from '@/shared/text/dates'
import { AppEmptyState, AppIconButton } from '@/shared/ui'

import { OWN_QUESTIONS_MAX, type Question } from '../domain/question'

defineProps<{ questions: readonly Question[] }>()
const emit = defineEmits<{ edit: [question: Question]; remove: [question: Question] }>()
</script>

<template>
  <section class="mv-question-group" aria-labelledby="own-questions">
    <header>
      <h2 id="own-questions">Свои вопросы</h2>
      <span>{{ questions.length }} из {{ OWN_QUESTIONS_MAX }}</span>
    </header>
    <p v-if="questions.length >= OWN_QUESTIONS_MAX" class="mv-question-group__limit" role="status">
      <strong>Больше вопросов добавить нельзя.</strong> Удалите ненужный, чтобы добавить новый.
    </p>
    <AppEmptyState
      v-if="!questions.length"
      title="Своих вопросов пока нет"
      text="Добавьте вопрос, который важен именно вам, — например: «Где я отвлекался и что меня отвлекло?»"
    >
      <template #icon><IconQuestion /></template>
    </AppEmptyState>
    <ul v-else>
      <li v-for="question in questions" :key="question.id">
        <div class="mv-question-group__text">
          {{ question.text }}
          <small>Добавлен: {{ formatMoment(question.createdAt) }}</small>
        </div>
        <AppIconButton
          :label="`Изменить вопрос «${question.text}»`"
          size="sm"
          :tooltip="false"
          @click="emit('edit', question)"
        >
          <IconPencil />
        </AppIconButton>
        <AppIconButton
          :label="`Удалить вопрос «${question.text}»`"
          size="sm"
          :tooltip="false"
          @click="emit('remove', question)"
        >
          <IconTrash />
        </AppIconButton>
      </li>
    </ul>
  </section>
</template>

<style src="./question-group.css"></style>
