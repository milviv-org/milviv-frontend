import { AppError, isAppError } from '@/shared/kernel/app-error'
import type { HttpClient } from '@/shared/http/http-client'

import type { TaskRepository } from '../application/ports'
import { toTask, toTaskBody, type TaskDto } from './task-dto'

export const PAGE_SIZE = 20

export function createHttpTaskRepository(http: HttpClient): TaskRepository {
  return {
    async list({ status, projectId, goalId, text }, page, signal) {
      const { items } = await http.request<{ items: TaskDto[] }>('GET', '/tasks', {
        // API не сообщает общее число задач. Просим на одну больше: пришла — есть следующая страница.
        query: {
          status,
          projectId,
          goalId,
          q: text,
          limit: PAGE_SIZE + 1,
          offset: (page - 1) * PAGE_SIZE,
        },
        signal,
      })
      return { tasks: items.slice(0, PAGE_SIZE).map(toTask), hasNext: items.length > PAGE_SIZE }
    },
    async get(id) {
      return toTask(await http.request<TaskDto>('GET', `/tasks/${id}`))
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
