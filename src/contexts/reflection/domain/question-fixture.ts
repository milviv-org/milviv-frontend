import type { Question } from './question'
import type { Answer } from './task-reflection'

/** Вопрос и ответ для тестов: указываем только то, что важно проверке. */
export const createQuestion = (fields: Partial<Question> = {}): Question => ({
  id: 'q1',
  text: 'Что помогло?',
  isStandard: true,
  createdAt: '2027-01-01T10:00:00Z',
  ...fields,
})

export const createAnswer = (fields: Partial<Answer> = {}): Answer => ({
  id: 1,
  questionId: 'q1',
  question: 'Что помогло?',
  text: 'Тишина',
  createdAt: '2027-01-01T10:00:00Z',
  ...fields,
})
