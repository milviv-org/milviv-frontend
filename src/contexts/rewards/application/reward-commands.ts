import { isAppError } from '@/shared/kernel/app-error'

import type { Reward } from '../domain/reward'
import { parseRewardDraft, type RewardDraft } from '../domain/reward-draft'
import type { PointsBalance } from './points-balance'
import type { RewardRepository } from './ports'

export interface RewardCommands {
  create(draft: RewardDraft): Promise<void>
  /** Бросает `CONFLICT`, если награду успели изменить в другом месте. */
  update(reward: Reward, draft: RewardDraft): Promise<void>
  /** История и потраченные баллы остаются. */
  remove(reward: Reward): Promise<void>
  /** Возвращает, сколько списано. Бросает `CONFLICT`, если баллов не хватает. */
  redeem(reward: Reward): Promise<number>
}

export function createRewardCommands(
  repository: RewardRepository,
  balance: Pick<PointsBalance, 'set' | 'refresh'>,
): RewardCommands {
  return {
    async create(draft) {
      await repository.create(parseRewardDraft(draft))
    },
    async update({ id, version }, draft) {
      await repository.update(id, parseRewardDraft(draft), version)
    },
    remove: ({ id }) => repository.remove(id),
    async redeem({ id }) {
      try {
        const redeemed = await repository.redeem(id)
        balance.set(redeemed.balance)
        return redeemed.pointsSpent
      } catch (error) {
        // Баллы потратили в другом месте: кнопка доступна только из-за старого баланса.
        if (isAppError(error, 'CONFLICT')) await balance.refresh()
        throw error
      }
    },
  }
}
