import { beforeEach, expect, it, vi } from 'vitest'

import type { HttpClient } from '@/shared/http/http-client'
import { AppError } from '@/shared/kernel/app-error'

import { emptyDraft } from '../domain/task-draft'
import { createTask } from '../domain/task-fixture'
import { createHttpParentCatalog } from './http-parent-catalog'
import { createHttpTaskRepository, PAGE_SIZE } from './http-task-repository'

const request = vi.fn()
const http = { request } as HttpClient
const repository = createHttpTaskRepository(http)
const dto = (id: string) => ({ ...createTask({ id }), createdAt: '', updatedAt: '' })
const many = (count: number) => Array.from({ length: count }, (_, index) => dto(String(index)))

beforeEach(() => {
  request.mockReset()
})

it('узнаёт о следующей странице по лишней задаче и не показывает её', async () => {
  request.mockResolvedValue({ items: many(PAGE_SIZE + 1) })
  const parents = { projectId: null, goalId: null }

  const page = await repository.list({ status: 'ACTIVE', ...parents, text: 'отчёт' }, 3)

  expect(page.tasks).toHaveLength(PAGE_SIZE)
  expect(page.hasNext).toBe(true)
  expect(request).toHaveBeenCalledWith(
    'GET',
    '/tasks',
    expect.objectContaining({
      query: {
        status: 'ACTIVE',
        ...parents,
        q: 'отчёт',
        limit: PAGE_SIZE + 1,
        offset: 2 * PAGE_SIZE,
      },
    }),
  )
})

it('ровно полная страница — последняя', async () => {
  request.mockResolvedValue({ items: many(PAGE_SIZE) })
  const page = await repository.list({ status: null, projectId: null, goalId: null, text: null }, 1)
  expect(page.hasNext).toBe(false)
})

it('при изменении отправляет все поля и версию', async () => {
  request.mockResolvedValue(dto('1'))
  await repository.update('1', { ...emptyDraft, title: 'Читать', customPoints: 12 }, 4)

  expect(request).toHaveBeenCalledWith('PUT', '/tasks/1', {
    body: {
      title: 'Читать',
      description: null,
      difficulty: 'NOVICE',
      points: 12,
      startDate: null,
      deadline: null,
      reminderAt: null,
      projectId: null,
      goalId: null,
      version: 4,
    },
  })
})

it('ошибку points относит к полю формы customPoints', async () => {
  request.mockRejectedValue(new AppError('VALIDATION', [{ field: 'points', message: 'Много' }]))
  await expect(repository.create(emptyDraft)).rejects.toMatchObject({
    violations: [{ field: 'customPoints', message: 'Много' }],
  })
})

it('справочник читает до конца', async () => {
  const goals = Array.from({ length: 130 }, (_, index) => ({ id: String(index), title: 'Цель' }))
  request.mockResolvedValueOnce({ items: goals.slice(0, 100) })
  request.mockResolvedValueOnce({ items: goals.slice(100) })

  await expect(createHttpParentCatalog(http).goals()).resolves.toHaveLength(130)
  expect(request).toHaveBeenCalledTimes(2)
})
