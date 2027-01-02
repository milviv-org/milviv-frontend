import * as v from 'valibot'

import { AppError, validOrThrow } from '@/shared/kernel/app-error'

/** Стандартные вопросы общие для всех, изменить и удалить можно только свои. */
export interface Question {
  readonly id: string
  readonly text: string
  readonly isStandard: boolean
  readonly createdAt: string
}

export const QUESTION_MAX = 500
/** Больше своих вопросов сервер не хранит. */
export const OWN_QUESTIONS_MAX = 100

const FieldsSchema = v.object({
  text: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty('Напишите вопрос'),
    v.maxLength(QUESTION_MAX, `Вопрос — не больше ${QUESTION_MAX} символов`),
  ),
})

/** Проверяет текст вопроса. `others` — остальные вопросы: одинаковые в списке не различить. */
export function parseQuestionText(draft: string, others: readonly Question[]): string {
  const { text } = validOrThrow(
    v.safeParse(FieldsSchema, { text: draft }, { abortPipeEarly: true }),
  )
  const same = others.find((other) => comparable(other.text) === comparable(text))
  if (same) {
    const message = `Такой вопрос уже есть — среди ${same.isStandard ? 'стандартных' : 'своих'}`
    throw new AppError('VALIDATION', [{ field: 'text', message }])
  }
  return text
}

const comparable = (text: string) => text.trim().toLocaleLowerCase('ru')
