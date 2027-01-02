import type { HttpClient } from '@/shared/http/http-client'
import type { EventBus } from '@/shared/kernel/event-bus'

import type { StatisticsEvents } from './application/events'
import { createHttpProgressReader } from './infrastructure/http-progress-reader'
import { createHttpSummaryReader } from './infrastructure/http-summary-reader'
import type { Statistics } from './ui/statistics-injection'

export type { StatisticsEvents }
export { provideStatistics } from './ui/statistics-injection'

interface StatisticsOptions {
  readonly http: HttpClient
  readonly events: EventBus<StatisticsEvents>
}

export const createStatistics = ({ http, events }: StatisticsOptions): Statistics => ({
  summary: createHttpSummaryReader(http),
  progress: createHttpProgressReader(http),
  events,
})

export const loadStatisticsPage = () => import('./ui/StatisticsPage.vue')
