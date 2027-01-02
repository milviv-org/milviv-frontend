import { defineAsyncComponent } from 'vue'

import type { HttpClient } from '@/shared/http/http-client'

import { createReflectionCommands } from './application/reflection-commands'
import { createHttpQuestionRepository } from './infrastructure/http-question-repository'
import { createHttpTaskReflectionRepository } from './infrastructure/http-task-reflection-repository'
import type { Reflection } from './ui/reflection-injection'

export { provideReflection } from './ui/reflection-injection'

export function createReflection(http: HttpClient): Reflection {
  const questions = createHttpQuestionRepository(http)
  const tasks = createHttpTaskReflectionRepository(http)
  return { questions, tasks, commands: createReflectionCommands(questions, tasks) }
}

export const loadQuestionsPage = () => import('./ui/QuestionsPage.vue')
/** Предложение ответить сразу после выполнения. */
export const ReflectionOffer = defineAsyncComponent(() => import('./ui/ReflectionOffer.vue'))
/** Вопросы и ответы на странице задачи. */
export const TaskReflection = defineAsyncComponent(() => import('./ui/TaskReflection.vue'))
