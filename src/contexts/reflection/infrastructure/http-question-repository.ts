import type { HttpClient } from '@/shared/http/http-client'

import type { QuestionRepository } from '../application/ports'
import { toQuestion, type QuestionDto } from './question-dto'

const PATH = '/reflection/questions'

export function createHttpQuestionRepository(http: HttpClient): QuestionRepository {
  return {
    async list(signal) {
      const { items } = await http.request<{ items: QuestionDto[] }>('GET', PATH, { signal })
      return items.map(toQuestion)
    },
    async create(text) {
      return toQuestion(await http.request<QuestionDto>('POST', PATH, { body: { text } }))
    },
    async update(id, text) {
      return toQuestion(await http.request<QuestionDto>('PUT', `${PATH}/${id}`, { body: { text } }))
    },
    remove: (id) => http.request('DELETE', `${PATH}/${id}`),
  }
}
