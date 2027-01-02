import type { EventBus } from '@/shared/kernel/event-bus'
import { createInjection } from '@/shared/vue/injection'

import type { StatisticsEvents } from '../application/events'
import type { ProgressReader, SummaryReader } from '../application/ports'

export interface Statistics {
  readonly summary: SummaryReader
  readonly progress: ProgressReader
  readonly events: Pick<EventBus<StatisticsEvents>, 'subscribe'>
}

export const { provide: provideStatistics, use: useStatistics } =
  createInjection<Statistics>('Statistics')
