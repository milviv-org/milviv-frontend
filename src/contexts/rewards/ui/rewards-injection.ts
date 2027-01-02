import { createInjection } from '@/shared/vue/injection'

import type { HiddenRewards } from '../application/hidden-rewards'
import type { PointsBalance } from '../application/points-balance'
import type { PointsHistory, RewardRepository } from '../application/ports'
import type { RewardCommands } from '../application/reward-commands'

/** Всё, что нужно экранам контекста. Менять данные можно только через `commands`. */
export interface Rewards {
  readonly balance: PointsBalance
  readonly rewards: Pick<RewardRepository, 'list' | 'get'>
  readonly history: PointsHistory
  readonly hidden: HiddenRewards
  readonly commands: RewardCommands
  /** Нужен при выходе: чужие баллы и пароль не должны остаться в памяти. */
  clear(): void
}

export const { provide: provideRewards, use: useRewards } = createInjection<Rewards>('Rewards')
