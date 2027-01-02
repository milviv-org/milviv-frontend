import type { HttpClient } from '@/shared/http/http-client'

import type { ParentCatalog } from '../application/ports'
import type { GoalRef, ProjectRef } from '../domain/parents'
import { readAll } from '@/shared/http/read-pages'

export function createHttpParentCatalog(http: HttpClient): ParentCatalog {
  return {
    async projects(signal) {
      const projects = await readAll<ProjectRef>(http, '/projects', { signal })
      return projects.map(({ id, title, status, deadline, goalId }) => ({
        id,
        title,
        status,
        deadline,
        goalId,
      }))
    },
    async goals(signal) {
      const goals = await readAll<GoalRef>(http, '/goals', { signal })
      return goals.map(({ id, title }) => ({ id, title }))
    },
  }
}
