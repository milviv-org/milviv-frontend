import { AppError, isAppError } from '@/shared/kernel/app-error'
import type { HttpClient } from '@/shared/http/http-client'

import type { TaskRepository } from '../application/ports'
import { readPage } from '@/shared/http/read-pages'
import { toTask, toTaskBody, type TaskDto } from './task-dto'

export const PAGE_SIZE = 20

export function createHttpTaskRepository(http: HttpClient): TaskRepository {
  return {
    async list({ status, projectId, goalId, text }, page, signal) {
      const query = { status, projectId, goalId, q: text }
      const request = { query, page, size: PAGE_SIZE, signal }
      const { items, hasNext } = await readPage<TaskDto>(http, '/tasks', request)
      return { items: items.map(toTask), hasNext }
    },
    async get(id, signal) {
      return toTask(await http.request<TaskDto>('GET', `/tasks/${id}`, { signal }))
    },
    async create(draft) {
      return withDraftFields(async () =>
        toTask(await http.request<TaskDto>('POST', '/tasks', { body: toTaskBody(draft) })),
      )
    },
    async update(id, draft, version) {
      return withDraftFields(async () =>
        toTask(
          await http.request<TaskDto>('PUT', `/tasks/${id}`, {
            body: { ...toTaskBody(draft), version },
          }),
        ),
      )
    },
    remove: (id) => http.request('DELETE', `/tasks/${id}`),
    async complete(id) {
      const { task, pointsAwarded } = await http.request<{ task: TaskDto; pointsAwarded: number }>(
        'POST',
        `/tasks/${id}/complete`,
      )
      return { task: toTask(task), pointsAwarded }
    },
    async cancel(id) {
      return toTask(await http.request<TaskDto>('POST', `/tasks/${id}/cancel`))
    },
  }
}

/** Поле `points` в API — это `customPoints` черновика: ошибка должна попасть под нужное поле формы. */
async function withDraftFields<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request()
  } catch (error) {
    if (!isAppError(error, 'VALIDATION')) throw error
    throw new AppError(
      'VALIDATION',
      error.violations.map(({ field, message }) => ({
        field: field === 'points' ? 'customPoints' : field,
        message,
      })),
      { cause: error },
    )
  }
}
