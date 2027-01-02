import type { Question } from './question'

export interface Answer {
  readonly id: number
  /** `null` — вопрос удалили. */
  readonly questionId: string | null
  /** Текст вопроса, каким он был в момент ответа. */
  readonly question: string
  readonly text: string
  readonly createdAt: string
}

/** Вопросы задачи и ответы на них. Вопросов нет — рефлексия для задачи отключена. */
export interface TaskReflection {
  readonly questions: readonly Question[]
  readonly answers: readonly Answer[]
}

export interface NewAnswer {
  readonly questionId: string
  readonly text: string
}

/** Длиннее сервер не принимает. */
export const ANSWER_MAX = 5000

/** Ответ даётся один раз, поэтому спрашиваем только об оставшемся. */
export function unansweredQuestions({ questions, answers }: TaskReflection): readonly Question[] {
  const answered = new Set(answers.map(({ questionId }) => questionId))
  return questions.filter(({ id }) => !answered.has(id))
}

/** Пустые ответы не отправляем: на эти вопросы можно ответить позже. */
export function filledAnswers(drafts: readonly NewAnswer[]): readonly NewAnswer[] {
  return drafts
    .map(({ questionId, text }) => ({ questionId, text: text.trim() }))
    .filter(({ text }) => text !== '')
}
