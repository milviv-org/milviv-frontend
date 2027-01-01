import { shallowRef } from 'vue'

import type { HttpClient } from '@/shared/http/http-client'

import { createPointsBalance, type PointsBalance } from './application/points-balance'
import { createHttpPointsReader } from './infrastructure/http-points-reader'

export type { PointsBalance }
export { default as PointsBadge } from './ui/PointsBadge.vue'
export { providePointsBalance, usePointsBalance } from './ui/points-injection'

export function createRewards(http: HttpClient): PointsBalance {
  return createPointsBalance(createHttpPointsReader(http), shallowRef<number | null>(null))
}
