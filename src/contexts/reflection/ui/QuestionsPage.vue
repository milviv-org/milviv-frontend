<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import IconPlus from '~icons/lucide/plus'

import { errorText } from '@/shared/text/error-text'
import {
  AppBadge,
  AppButton,
  AppConfirm,
  AppLoadError,
  AppPage,
  AppSkeleton,
  toast,
} from '@/shared/ui'
import { useLoad } from '@/shared/vue/use-load'

import { OWN_QUESTIONS_MAX, type Question } from '../domain/question'
import OwnQuestions from './OwnQuestions.vue'
import QuestionForm from './QuestionForm.vue'
import { useReflection } from './reflection-injection'

const PARENT = { title: 'Настройки', to: { name: 'settings' } }

const { questions, commands } = useReflection()
const { data, error, reload } = useLoad(
  () => null,
  (_params, signal) => questions.list(signal),
)

const standard = computed(() => data.value?.filter(({ isStandard }) => isStandard) ?? [])
const own = computed(() => data.value?.filter(({ isStandard }) => !isStandard) ?? [])

/** Новый номер — новая форма, без остатков прошлой. */
const form = shallowRef<{ id: number; question: Question | null }>()
const isFormOpen = ref(false)
function openForm(question: Question | null) {
  form.value = { id: (form.value?.id ?? 0) + 1, question }
  isFormOpen.value = true
}

const removed = shallowRef<Question>()
const isAsking = ref(false)
const isRemoving = ref(false)
function askRemove(question: Question) {
  removed.value = question
  isAsking.value = true
}
async function remove(question: Question) {
  isRemoving.value = true
  try {
    await commands.removeQuestion(question)
    isAsking.value = false
    void reload()
  } catch (cause) {
    toast.show({ kind: 'error', title: 'Не удалось удалить вопрос', text: errorText(cause) })
  } finally {
    isRemoving.value = false
  }
}
</script>

<template>
  <AppPage title="Вопросы рефлексии" :parent="PARENT" actions-below>
    <template #details>
      <p class="mv-muted">
        MILVIV задаёт их после выполнения задачи. Новым задачам назначаются стандартные, свои
        выбирайте на странице задачи.
      </p>
    </template>
    <template #actions>
      <AppButton
        variant="primary"
        :disabled="!data || own.length >= OWN_QUESTIONS_MAX"
        @click="openForm(null)"
      >
        <IconPlus />Добавить
      </AppButton>
    </template>
    <AppLoadError v-if="error" :error @retry="reload" />
    <AppSkeleton v-else-if="!data" height="320px" />
    <template v-else>
      <OwnQuestions :questions="own" @edit="openForm" @remove="askRemove" />
      <section class="mv-question-group" aria-labelledby="standard-questions">
        <header>
          <h2 id="standard-questions">Стандартные вопросы</h2>
          <span>Только просмотр</span>
        </header>
        <ul>
          <li v-for="question in standard" :key="question.id">
            <span class="mv-question-group__text">{{ question.text }}</span>
            <AppBadge>Стандартный</AppBadge>
          </li>
        </ul>
      </section>
    </template>
  </AppPage>
  <QuestionForm
    v-if="form"
    :key="form.id"
    v-model:open="isFormOpen"
    :question="form.question"
    :existing="data ?? []"
    @saved="reload"
  />
  <AppConfirm
    v-if="removed"
    v-model:open="isAsking"
    title="Удалить вопрос?"
    :text="`«${removed.text}» пропадёт из всех задач. Ответы, которые вы уже дали, сохранятся.`"
    action="Удалить"
    cancel="Оставить"
    :loading="isRemoving"
    @confirm="remove(removed)"
  />
</template>

<style src="./question-group.css"></style>
