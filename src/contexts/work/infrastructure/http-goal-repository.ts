import type { HttpClient } from '@/shared/http/http-client'

import type { GoalRepository } from '../application/ports'
import type { Goal } from '../domain/goal'
import type { GoalDraft } from '../domain/goal-draft'
import { readPage } from '@/shared/http/read-pages'

const PAGE_SIZE = 12

export function createHttpGoalRepository(http: HttpClient): GoalRepository {
  return {
    async list(page, signal) {
      const request = { page, size: PAGE_SIZE, signal }
      const { items, hasNext } = await readPage<Goal>(http, '/goals', request)
      return { items: items.map(toGoal), hasNext }
    },
    async get(id, signal) {
      return toGoal(await http.request<Goal>('GET', `/goals/${id}`, { signal }))
    },
    async create(draft) {
      return toGoal(await http.request<Goal>('POST', '/goals', { body: toBody(draft) }))
    },
    async update(id, draft, version) {
      const body = { ...toBody(draft), version }
      return toGoal(await http.request<Goal>('PUT', `/goals/${id}`, { body }))
    },
    remove: (id) => http.request('DELETE', `/goals/${id}`),
  }
}

/** Ответ API отличается от `Goal` только лишними полями. */
const toGoal = ({ id, title, description, version }: Goal): Goal => ({
  id,
  title,
  description,
  version,
})

const toBody = ({ title, description }: GoalDraft) => ({ title, description: description || null })
