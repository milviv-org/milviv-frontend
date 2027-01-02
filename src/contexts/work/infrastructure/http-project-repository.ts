import type { HttpClient } from '@/shared/http/http-client'
import { AppError, isAppError } from '@/shared/kernel/app-error'

import type { ProjectRepository } from '../application/ports'
import { readPage } from '@/shared/http/read-pages'
import { toProject, toProjectBody, type ProjectDto } from './project-dto'

const PAGE_SIZE = 12

export function createHttpProjectRepository(http: HttpClient): ProjectRepository {
  const post = async (path: string, body?: object) =>
    toProject(await http.request<ProjectDto>('POST', path, { body }))

  return {
    async list({ status, goalId }, page, signal) {
      const query = { status, goalId }
      const request = { query, page, size: PAGE_SIZE, signal }
      const { items, hasNext } = await readPage<ProjectDto>(http, '/projects', request)
      return { items: items.map(toProject), hasNext }
    },
    async get(id, signal) {
      return toProject(await http.request<ProjectDto>('GET', `/projects/${id}`, { signal }))
    },
    create: (draft) => withDeadlineText(() => post('/projects', toProjectBody(draft))),
    update: (id, draft, version) =>
      withDeadlineText(async () => {
        const body = { ...toProjectBody(draft), version }
        return toProject(await http.request<ProjectDto>('PUT', `/projects/${id}`, { body }))
      }),
    remove: (id) => http.request('DELETE', `/projects/${id}`),
    complete: (id) => post(`/projects/${id}/complete`),
    cancel: (id) => post(`/projects/${id}/cancel`),
  }
}

/** Сервер пишет в ошибке дату вида 2027-01-31. Причина у этого поля одна, поэтому текст свой. */
async function withDeadlineText<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request()
  } catch (error) {
    if (!isAppError(error, 'VALIDATION')) throw error
    const message = 'Срок проекта раньше сроков его задач — сначала перенесите задачи'
    throw new AppError(
      'VALIDATION',
      error.violations.map((item) => (item.field === 'deadline' ? { ...item, message } : item)),
      { cause: error },
    )
  }
}
