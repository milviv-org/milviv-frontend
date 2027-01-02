import { expect, it } from 'vitest'

import { parseQuestionText, QUESTION_MAX } from './question'
import { createAnswer, createQuestion } from './question-fixture'
import { filledAnswers, unansweredQuestions } from './task-reflection'

const standard = createQuestion()
const own = createQuestion({ id: 'q2', text: 'Сколько ушло времени?', isStandard: false })

it('текст вопроса: убирает пробелы по краям, пустой и длинный не принимает', () => {
  const problem = (message: string) =>
    expect.objectContaining({ violations: [{ field: 'text', message }] })
  expect(parseQuestionText('  Что дальше? ', [])).toBe('Что дальше?')
  expect(() => parseQuestionText('   ', [])).toThrow(problem('Напишите вопрос'))
  expect(() => parseQuestionText('а'.repeat(QUESTION_MAX + 1), [])).toThrow(
    problem('Вопрос — не больше 500 символов'),
  )
})

it('повтор вопроса находит без учёта регистра и говорит, где он', () => {
  const messageOf = (text: string) => {
    try {
      parseQuestionText(text, [standard, own])
    } catch (error) {
      return (error as { violations: { message: string }[] }).violations[0]?.message
    }
  }
  expect(messageOf('что ПОМОГЛО? ')).toContain('среди стандартных')
  expect(messageOf('Сколько ушло времени?')).toContain('среди своих')
})

it('спрашивает только о том, на что ещё не ответили', () => {
  const removed = createAnswer({ id: 2, questionId: null, question: 'Удалённый' })
  const reflection = { questions: [standard, own], answers: [createAnswer(), removed] }
  expect(unansweredQuestions(reflection)).toEqual([own])
})

it('пустые ответы не отправляет', () => {
  const drafts = [
    { questionId: 'q1', text: ' Тишина ' },
    { questionId: 'q2', text: ' \n ' },
  ]
  expect(filledAnswers(drafts)).toEqual([{ questionId: 'q1', text: 'Тишина' }])
})
