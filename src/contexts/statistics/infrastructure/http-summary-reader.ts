import type { HttpClient } from '@/shared/http/http-client'

import type { SummaryReader } from '../application/ports'
import type { Summary } from '../domain/summary'

export function createHttpSummaryReader(http: HttpClient): SummaryReader {
  return {
    async read({ from, to }, signal) {
      const dto = await http.request<Summary>('GET', '/statistics/summary', {
        query: { from, to },
        signal,
      })
      return {
        total: dto.total,
        byDifficulty: dto.byDifficulty,
        deadlines: dto.deadlines,
        plan: dto.plan,
        reschedules: dto.reschedules,
        byDay: dto.byDay,
        byWeekday: dto.byWeekday,
      }
    },
  }
}
