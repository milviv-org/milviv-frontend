import { createLiveLoad } from '@/shared/vue/live-load'

import type { PlanningEvents } from '../application/events'
import { usePlanning } from './planning-injection'

export const usePlanningLoad = createLiveLoad<PlanningEvents>(() => usePlanning().events)
