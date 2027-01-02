import type { HttpClient } from '@/shared/http/http-client'
import { readAll } from '@/shared/http/read-pages'

import type { PlanRepository } from '../application/ports'
import { toPlan, toPlanBody, type PlanDto } from './plan-dto'

const PATH = '/plans'

export function createHttpPlanRepository(http: HttpClient): PlanRepository {
  return {
    async ofTask(taskId, signal) {
      return (await readAll<PlanDto>(http, PATH, { query: { taskId }, signal })).map(toPlan)
    },
    create: (fields) => http.request('POST', PATH, { body: toPlanBody(fields) }),
    update: (id, fields) => http.request('PUT', `${PATH}/${id}`, { body: toPlanBody(fields) }),
    remove: (id) => http.request('DELETE', `${PATH}/${id}`),
  }
}
