<script setup lang="ts">
import { promiseTimeout, useTimeoutFn } from '@vueuse/core'
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import IconCheck from '~icons/lucide/circle-check'
import IconQuestion from '~icons/lucide/message-circle-question-mark'

import { AppButton } from '@/shared/ui'
import { useLoad } from '@/shared/vue/use-load'

import { unansweredQuestions, type TaskReflection } from '../domain/task-reflection'
import AnswerForm from './AnswerForm.vue'
import { useReflection } from './reflection-injection'
import { questionCount, savedText } from './reflection-text'

/** Предложение ответить на вопросы под только что выполненной задачей. Ничего не блокирует. */
const { taskId } = defineProps<{ taskId: string; taskPage: RouteLocationRaw }>()

/** Сначала поощрение, потом вопросы. */
const REWARD_MS = 1000
const SAVED_MS = 4000

const { tasks } = useReflection()
const step = ref<'offer' | 'answers' | 'saved' | 'closed'>('offer')

// Ошибку не показываем: предложение необязательное, вопросы есть и на странице задачи.
const { data, reload } = useLoad(
  () => taskId,
  async (id, signal) => {
    const [reflection] = await Promise.all([tasks.get(id, signal), promiseTimeout(REWARD_MS)])
    return reflection
  },
)
const questions = computed(() => (data.value ? unansweredQuestions(data.value) : []))

const form = useTemplateRef('form')
async function startAnswering() {
  step.value = 'answers'
  await nextTick()
  form.value?.querySelector('textarea')?.focus()
}

const { start: closeLater } = useTimeoutFn(() => (step.value = 'closed'), SAVED_MS, {
  immediate: false,
})
function onSaved(reflection: TaskReflection) {
  data.value = reflection
  step.value = 'saved'
  closeLater()
}
</script>

<template>
  <Transition name="mv-offer" appear>
    <div v-if="data && step === 'saved'" class="mv-offer mv-offer--line" role="status">
      <IconCheck class="mv-offer__done" />
      <p class="mv-offer__text">
        <strong>Ответы сохранены</strong>
        <span>{{ savedText(data) }}</span>
      </p>
      <AppButton v-if="questions.length" variant="ghost" size="sm" :to="taskPage">
        Открыть задачу
      </AppButton>
    </div>
    <aside
      v-else-if="questions.length && step === 'offer'"
      class="mv-offer mv-offer--line"
      aria-label="Предложение ответить на вопросы"
    >
      <IconQuestion class="mv-offer__icon" />
      <p class="mv-offer__text">
        <strong>Как прошло? {{ questionCount(questions.length) }}, пока свежо</strong>
        <span>Можно ответить на часть — остальные подождут на странице задачи.</span>
      </p>
      <div class="mv-offer__buttons">
        <AppButton size="sm" @click="startAnswering">Ответить</AppButton>
        <AppButton size="sm" variant="ghost" @click="step = 'closed'">Позже</AppButton>
      </div>
    </aside>
    <section
      v-else-if="questions.length && step === 'answers'"
      ref="form"
      class="mv-offer"
      aria-label="Рефлексия"
    >
      <div class="mv-offer__head">
        <h3 class="mv-h3">Рефлексия</h3>
        <p>Сохранятся только заполненные ответы, пустые подождут на странице задачи.</p>
      </div>
      <AnswerForm :task-id :questions @saved="onSaved" @outdated="reload">
        <template #actions>
          <div class="mv-offer__buttons mv-offer__buttons--end">
            <AppButton size="sm" variant="ghost" @click="step = 'closed'">Позже</AppButton>
            <AppButton size="sm" variant="ghost" :to="taskPage">Открыть задачу</AppButton>
          </div>
        </template>
      </AnswerForm>
    </section>
  </Transition>
</template>

<style>
.mv-offer {
  --mv-icon-size: 20px;

  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-offer--line {
  flex-flow: row wrap;
  align-items: center;
  gap: var(--space-3);
}

.mv-offer__icon {
  color: var(--color-text-muted);
}

.mv-offer__done {
  color: var(--color-success);
}

.mv-offer__text {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.mv-offer__text strong {
  font-weight: 600;
}

.mv-offer :is(.mv-offer__text span, .mv-offer__head p) {
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-offer__buttons {
  display: flex;
  gap: var(--space-2);
}

.mv-offer__buttons--end {
  margin-left: auto;
}

@media (width < 768px) {
  .mv-offer__buttons {
    width: 100%;
  }

  .mv-offer__buttons > .mv-btn {
    flex: 1;
  }
}

/* Шаги сменяются сразу, плавно только появление и уход всего блока. */
.mv-offer-enter-active {
  transition:
    opacity var(--duration-slow) var(--ease-enter),
    transform var(--duration-slow) var(--ease-enter);
}

.mv-offer-enter-from {
  opacity: 0;
  transform: translateY(calc(-6px * var(--mv-motion)));
}

.mv-offer-leave-active {
  display: none;
}
</style>
