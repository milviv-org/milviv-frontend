import type { HttpClient } from '@/shared/http/http-client'
import { AppError, isAppError } from '@/shared/kernel/app-error'
import type { Difficulty } from '@/shared/kernel/difficulty'
import type { IsoDate } from '@/shared/kernel/iso-date'

import type { ProjectRepository } from '../application/ports'
import type { Project } from '../domain/project'
import type { ProjectDraft } from '../domain/project-draft'
import type { WorkStatus } from '../domain/status'
import { readPage } from '@/shared/http/read-pages'

const PAGE_SIZE = 12

interface ProjectDto {
  id: string
  title: string
  description: string | null
  goalId: string | null
  calculatedDifficulty: Difficulty | null
  status: WorkStatus
  deadline: IsoDate | null
  completedAt: string | null
  version: number
}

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
    create: (draft) => withDeadlineText(() => post('/projects', toBody(draft))),
    update: (id, draft, version) =>
      withDeadlineText(async () => {
        const body = { ...toBody(draft), version }
        return toProject(await http.request<ProjectDto>('PUT', `/projects/${id}`, { body }))
      }),
    remove: (id) => http.request('DELETE', `/projects/${id}`),
    complete: (id) => post(`/projects/${id}/complete`),
    cancel: (id) => post(`/projects/${id}/cancel`),
  }
}

function toProject(dto: ProjectDto): Project {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    goalId: dto.goalId,
    difficulty: dto.calculatedDifficulty,
    status: dto.status,
    deadline: dto.deadline,
    completedAt: dto.completedAt,
    version: dto.version,
  }
}

/** PUT заменяет проект целиком, поэтому всегда отправляем все поля. */
function toBody({ title, description, deadline, goalId }: ProjectDraft) {
  return { title, description: description || null, deadline, goalId }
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
