import { ref, shallowRef } from 'vue'

import type { HttpClient } from '@/shared/http/http-client'

import { createHiddenRewards } from './application/hidden-rewards'
import { createPointsBalance } from './application/points-balance'
import { createRewardCommands } from './application/reward-commands'
import { withHiddenPassword } from './infrastructure/hidden-password-header'
import { createHttpHiddenRewardsGateway } from './infrastructure/http-hidden-rewards-gateway'
import { createHttpPointsHistory } from './infrastructure/http-points-history'
import { createHttpPointsReader } from './infrastructure/http-points-reader'
import { createHttpRewardRepository } from './infrastructure/http-reward-repository'
import type { Rewards } from './ui/rewards-injection'

export type { Rewards }
export { default as PointsBadge } from './ui/PointsBadge.vue'
export { provideRewards, useRewards } from './ui/rewards-injection'

export function createRewards(http: HttpClient): Rewards {
  const balance = createPointsBalance(createHttpPointsReader(http), shallowRef<number | null>(null))
  const hidden = createHiddenRewards(createHttpHiddenRewardsGateway(http), ref(false))
  const httpWithPassword = withHiddenPassword(http, hidden)
  const rewards = createHttpRewardRepository(httpWithPassword)
  return {
    balance,
    hidden,
    rewards,
    history: createHttpPointsHistory(httpWithPassword),
    commands: createRewardCommands(rewards, balance),
    clear() {
      balance.clear()
      hidden.close()
    },
  }
}

export const loadRewardsPage = () => import('./ui/RewardsPage.vue')
/** Раздел настроек: пароль скрытых наград. */
export const loadHiddenRewardsPage = () => import('./ui/settings/HiddenRewardsPage.vue')
