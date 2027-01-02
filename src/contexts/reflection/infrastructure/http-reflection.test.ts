import { beforeEach, expect, it, vi } from 'vitest'

import type { HttpClient } from '@/shared/http/http-client'

import { createHttpQuestionRepository } from './http-question-repository'
import { createHttpTaskReflectionRepository } from './http-task-reflection-repository'

const request = vi.fn()
const http = { request } as HttpClient
const tasks = createHttpTaskReflectionRepository(http)
const questionDto = { id: 'q1', text: 'Что помогло?', standard: true, createdAt: '' }
const answerDto = {
  id: 7,
  taskId: 't1',
  completionId: 3,
  questionId: null,
  questionText: 'Прежний вопрос',
  answer: 'Тишина',
  createdAt: '',
}

beforeEach(() => {
  request.mockReset()
})

it('читает вопросы и ответы задачи', async () => {
  request.mockResolvedValue({ taskId: 't1', questions: [questionDto], answers: [answerDto] })
  await expect(tasks.get('t1')).resolves.toEqual({
    questions: [{ id: 'q1', text: 'Что помогло?', isStandard: true, createdAt: '' }],
    answers: [
      { id: 7, questionId: null, question: 'Прежний вопрос', text: 'Тишина', createdAt: '' },
    ],
  })
})

it('отправляет ответы и набор вопросов', async () => {
  request.mockResolvedValue({ questions: [], answers: [] })
  await tasks.answer('t1', [{ questionId: 'q1', text: 'Тишина' }])
  await tasks.setQuestions('t1', [])

  expect(request).toHaveBeenNthCalledWith(1, 'POST', '/reflection/tasks/t1/answers', {
    body: { answers: [{ questionId: 'q1', answer: 'Тишина' }] },
  })
  expect(request).toHaveBeenNthCalledWith(2, 'PUT', '/reflection/tasks/t1/questions', {
    body: { questionIds: [] },
  })
})

it('создаёт свой вопрос', async () => {
  request.mockResolvedValue({ ...questionDto, standard: false })
  const question = await createHttpQuestionRepository(http).create('Что помогло?')
  expect(question.isStandard).toBe(false)
  expect(request).toHaveBeenCalledWith('POST', '/reflection/questions', {
    body: { text: 'Что помогло?' },
  })
})
