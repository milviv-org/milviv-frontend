import { createInjection } from '@/shared/vue/injection'

import type { PointsBalance } from '../application/points-balance'

export const { provide: providePointsBalance, use: usePointsBalance } =
  createInjection<PointsBalance>('PointsBalance')
