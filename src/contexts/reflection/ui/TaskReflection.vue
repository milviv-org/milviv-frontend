<script setup lang="ts">
import { computed, ref } from 'vue'
import IconPencil from '~icons/lucide/pencil'
import IconQuestion from '~icons/lucide/message-circle-question-mark'

import { AppButton, AppLoadError, AppSection, AppSkeleton } from '@/shared/ui'
import { useLoad } from '@/shared/vue/use-load'

import { unansweredQuestions, type TaskReflection } from '../domain/task-reflection'
import AnswerCard from './AnswerCard.vue'
import AnswerForm from './AnswerForm.vue'
import QuestionList from './QuestionList.vue'
import QuestionPicker from './QuestionPicker.vue'
import { useReflection } from './reflection-injection'

/** Раздел «Рефлексия» на странице задачи: до выполнения — вопросы, после — ответы. */
const { taskId, status } = defineProps<{
  taskId: string
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
}>()

const { tasks } = useReflection()
const { data, error, reload } = useLoad(() => taskId, tasks.get)

const isCompleted = computed(() => status === 'COMPLETED')
const questions = computed(() => data.value?.questions ?? [])
const answers = computed(() => data.value?.answers ?? [])
const unanswered = computed(() => (data.value ? unansweredQuestions(data.value) : []))

const hint = computed(() => {
  if (status === 'ACTIVE' && questions.value.length) {
    return 'После выполнения задачи вы ответите на эти вопросы.'
  }
  if (!isCompleted.value) return undefined
  if (answers.value.length) return 'Ответ даётся один раз — потом его нельзя изменить.'
  return unanswered.value.length
    ? 'Пара слов на каждый вопрос. Можно ответить не на все: остальные подождут здесь.'
    : undefined
})

/** Новый номер — новое окно, без прошлого незаконченного выбора. */
const pickerId = ref(0)
const isPicking = ref(false)
function pickQuestions() {
  pickerId.value++
  isPicking.value = true
}

function replace(reflection: TaskReflection) {
  data.value = reflection
}
</script>

<template>
  <AppSection title="Рефлексия" :hint>
    <template v-if="data" #action>
      <AppButton variant="ghost" size="sm" @click="pickQuestions">
        <IconPencil />Изменить вопросы
      </AppButton>
    </template>
    <AppLoadError v-if="error" :error @retry="reload" />
    <AppSkeleton v-else-if="!data" height="160px" />
    <template v-else>
      <AnswerCard v-for="answer in answers" :key="answer.id" :answer />
      <div v-if="isCompleted && unanswered.length" class="mv-reflection__card">
        <AnswerForm :task-id :questions="unanswered" @saved="replace" @outdated="reload" />
      </div>
      <QuestionList v-else-if="!isCompleted && questions.length" :questions />
      <p v-else-if="!answers.length" class="mv-reflection__card mv-reflection__off">
        <IconQuestion />Рефлексия для этой задачи отключена.
      </p>
    </template>
  </AppSection>
  <QuestionPicker
    v-if="pickerId"
    :key="pickerId"
    v-model:open="isPicking"
    :task-id
    :selected="questions"
    @saved="replace"
  />
</template>

<style>
.mv-reflection__card {
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-reflection__off {
  --mv-icon-size: 20px;

  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-text-muted);
}
</style>
