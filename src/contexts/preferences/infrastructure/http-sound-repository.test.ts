import { beforeEach, expect, it, vi } from 'vitest'

import type { HttpClient } from '@/shared/http/http-client'

import { createHttpSoundRepository } from './http-sound-repository'

const request = vi.fn()
const repository = createHttpSoundRepository({ request } as HttpClient)

beforeEach(() => {
  request.mockReset()
})

it('читает выбор, а незнакомый звук заменяет звуком по умолчанию', async () => {
  request.mockResolvedValue({
    items: [
      { event: 'TASK_CREATED', sound: 'drop' },
      { event: 'TASK_OVERDUE', sound: 'siren-v2' },
    ],
  })
  await expect(repository.read()).resolves.toEqual({
    TASK_CREATED: 'drop',
    TASK_COMPLETED: null,
    TASK_CANCELLED: null,
    TASK_REMINDER: null,
    TASK_OVERDUE: null,
  })
})

it('сохраняет звук и возвращает звук по умолчанию', async () => {
  request.mockResolvedValue({ items: [] })
  await repository.save('TASK_CREATED', 'bell')
  await repository.save('TASK_CREATED', null)
  expect(request).toHaveBeenNthCalledWith(1, 'PUT', '/settings/sounds/TASK_CREATED', {
    body: { sound: 'bell' },
  })
  expect(request).toHaveBeenNthCalledWith(2, 'DELETE', '/settings/sounds/TASK_CREATED')
})
