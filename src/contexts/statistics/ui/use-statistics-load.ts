import { createLiveLoad } from '@/shared/vue/live-load'

import type { StatisticsEvents } from '../application/events'
import { useStatistics } from './statistics-injection'

export const useStatisticsLoad = createLiveLoad<StatisticsEvents>(() => useStatistics().events)
