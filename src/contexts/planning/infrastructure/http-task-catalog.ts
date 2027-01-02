import type { HttpClient } from '@/shared/http/http-client'
import { readAll } from '@/shared/http/read-pages'

import type { TaskCatalog, TaskOption } from '../application/ports'

const PATH = '/tasks'

export function createHttpTaskCatalog(http: HttpClient): TaskCatalog {
  return {
    async active(signal) {
      const query = { status: 'ACTIVE' }
      return (await readAll<TaskOption>(http, PATH, { query, signal })).map(toOption)
    },
    async get(id, signal) {
      return toOption(await http.request<TaskOption>('GET', `${PATH}/${id}`, { signal }))
    },
  }
}

const toOption = ({ id, title, difficulty, points, deadline }: TaskOption): TaskOption => ({
  id,
  title,
  difficulty,
  points,
  deadline,
})
