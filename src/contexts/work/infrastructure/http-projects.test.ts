import { beforeEach, expect, it, vi } from 'vitest'

import type { HttpClient } from '@/shared/http/http-client'
import { AppError } from '@/shared/kernel/app-error'

import { emptyProjectDraft } from '../domain/project-draft'
import { createHttpProgressCatalog } from './http-progress-catalog'
import { createHttpProjectRepository } from './http-project-repository'

const request = vi.fn()
const http = { request } as HttpClient
const repository = createHttpProjectRepository(http)
const progressDto = {
  active: 1,
  completed: 2,
  cancelled: 0,
  overdue: 0,
  pointsEarned: 8,
  progressPercent: 66,
}

beforeEach(() => {
  request.mockReset()
})

it('сложность проекта берёт из calculatedDifficulty', async () => {
  request.mockResolvedValue({ id: 'p1', calculatedDifficulty: 'EXPERT' })
  await expect(repository.get('p1')).resolves.toMatchObject({ difficulty: 'EXPERT' })
})

it('при изменении отправляет все поля и версию', async () => {
  request.mockResolvedValue({})
  await repository.update('p1', { ...emptyProjectDraft, title: 'Грамматика' }, 4)
  expect(request).toHaveBeenCalledWith('PUT', '/projects/p1', {
    body: { title: 'Грамматика', description: null, deadline: null, goalId: null, version: 4 },
  })
})

it('про срок раньше задач объясняет своими словами, остальные ошибки не трогает', async () => {
  request.mockRejectedValue(
    new AppError('VALIDATION', [
      { field: 'deadline', message: 'не раньше 2027-01-31' },
      { field: 'title', message: 'Длинно' },
    ]),
  )
  await expect(repository.create(emptyProjectDraft)).rejects.toMatchObject({
    violations: [
      { field: 'deadline', message: expect.stringContaining('перенесите задачи') as string },
      { field: 'title', message: 'Длинно' },
    ],
  })
})

it('прогресс раскладывает по id, без задач — 0%', async () => {
  request.mockResolvedValue({
    items: [
      { projectId: 'p1', progress: progressDto },
      { projectId: 'p2', progress: { ...progressDto, progressPercent: null } },
    ],
  })
  const progress = await createHttpProgressCatalog(http).projects()
  expect(progress.get('p1')).toMatchObject({ completed: 2, percent: 66 })
  expect(progress.get('p2')?.percent).toBe(0)
})

it('прогресс цели знает число проектов', async () => {
  request.mockResolvedValue({ items: [{ goalId: 'g1', projects: 3, progress: progressDto }] })
  const progress = await createHttpProgressCatalog(http).goals()
  expect(progress.get('g1')).toMatchObject({ projects: 3, pointsEarned: 8 })
})
