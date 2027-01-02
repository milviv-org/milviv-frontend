import { createLiveLoad } from '@/shared/vue/live-load'

import type { WorkEvents } from '../application/events'
import { useWork } from './work-injection'

export const useLiveLoad = createLiveLoad<WorkEvents>(() => useWork().events)
