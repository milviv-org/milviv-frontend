import { beforeEach, expect, it, vi } from 'vitest'

import { createQuestion } from '../domain/question-fixture'
import { createReflectionCommands } from './reflection-commands'

const questions = { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() }
const tasks = { get: vi.fn(), setQuestions: vi.fn(), answer: vi.fn() }
const commands = createReflectionCommands(questions, tasks)
const own = createQuestion({ id: 'q2', text: 'Что дальше?', isStandard: false })

beforeEach(() => vi.resetAllMocks())

it('такой же вопрос второй раз не создаёт', async () => {
  await expect(commands.addQuestion('что дальше?', [own])).rejects.toMatchObject({
    code: 'VALIDATION',
  })
  expect(questions.create).not.toHaveBeenCalled()
})

it('вопрос можно сохранить без изменений: с самим собой его не сравнивают', async () => {
  await commands.changeQuestion(own, 'Что дальше?', [createQuestion(), own])
  expect(questions.update).toHaveBeenCalledWith('q2', 'Что дальше?')
})

it('отправляет только заполненные ответы', async () => {
  await commands.answer('t1', [
    { questionId: 'q1', text: 'Тишина' },
    { questionId: 'q2', text: ' ' },
  ])
  expect(tasks.answer).toHaveBeenCalledWith('t1', [{ questionId: 'q1', text: 'Тишина' }])
})
