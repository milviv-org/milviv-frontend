import { countOf } from '@/shared/text/number'

import { unansweredQuestions, type TaskReflection } from '../domain/task-reflection'

/** «4 вопроса» */
export const questionCount = (count: number) => countOf(count, ['вопрос', 'вопроса', 'вопросов'])

/** Что осталось после сохранения ответов. */
export function savedText(reflection: TaskReflection): string {
  const total = reflection.questions.length
  const left = unansweredQuestions(reflection).length
  if (left === 0) return 'Вы ответили на все вопросы.'
  return `Отвечено ${total - left} из ${total}. Остальные — на странице задачи.`
}
