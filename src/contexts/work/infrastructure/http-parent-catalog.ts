import type { HttpClient } from '@/shared/http/http-client'
import type { IsoDate } from '@/shared/kernel/iso-date'

import type { ParentCatalog } from '../application/ports'

interface ProjectDto {
  id: string
  title: string
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
  deadline: IsoDate | null
  goalId: string | null
}

interface GoalDto {
  id: string
  title: string
}

const PAGE_SIZE = 100

export function createHttpParentCatalog(http: HttpClient): ParentCatalog {
  /** Выпадающему списку нужны все элементы, а API отдаёт не больше 100 за раз. */
  async function readAll<Dto>(path: string, signal?: AbortSignal): Promise<Dto[]> {
    const all: Dto[] = []
    for (;;) {
      const { items } = await http.request<{ items: Dto[] }>('GET', path, {
        query: { limit: PAGE_SIZE, offset: all.length },
        signal,
      })
      all.push(...items)
      if (items.length < PAGE_SIZE) return all
    }
  }

  return {
    async projects(signal) {
      const projects = await readAll<ProjectDto>('/projects', signal)
      return projects.map(({ id, title, status, deadline, goalId }) => ({
        id,
        title,
        status,
        deadline,
        goalId,
      }))
    },
    async goals(signal) {
      const goals = await readAll<GoalDto>('/goals', signal)
      return goals.map(({ id, title }) => ({ id, title }))
    },
  }
}
