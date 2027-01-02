import { ref } from 'vue'

import { isAppError } from '@/shared/kernel/app-error'
import { toast, useItemActions } from '@/shared/ui'

import type { Reward } from '../domain/reward'
import { pointsText } from './reward-text'
import { useRewards } from './rewards-injection'

export interface RewardQuestion {
  readonly kind: 'redeem' | 'remove'
  readonly reward: Reward
  readonly failure: string
}

/** Получение и удаление награды. Вопросы показывает RewardConfirm. */
export function useRewardActions(reload: () => Promise<void>) {
  const { commands } = useRewards()
  const itemActions = useItemActions<RewardQuestion>()
  /** Какую награду только что получили: её карточка радуется. */
  const redeemedId = ref<string>()

  async function redeem(reward: Reward) {
    try {
      const spent = await commands.redeem(reward)
      redeemedId.value = reward.id
      toast.show({ kind: 'success', title: 'Награда получена', text: redeemedText(reward, spent) })
    } catch (error) {
      if (!isAppError(error, 'CONFLICT')) throw error
      toast.show({ kind: 'error', title: 'Баллов не хватает', text: 'Баланс уже обновлён.' })
    }
  }

  async function remove(reward: Reward) {
    await commands.remove(reward)
    void reload()
  }

  return {
    itemActions,
    redeemedId,
    askRedeem(reward: Reward) {
      redeemedId.value = undefined
      const question = { kind: 'redeem', reward, failure: 'Не удалось получить награду' } as const
      itemActions.ask(reward.id, question, () => redeem(reward))
    },
    askRemove(reward: Reward) {
      const question = { kind: 'remove', reward, failure: 'Не удалось удалить награду' } as const
      itemActions.ask(reward.id, question, () => remove(reward))
    },
  }
}

/** Уведомление переживёт закрытие скрытых наград, поэтому скрытую не называет. */
function redeemedText({ title, isHidden }: Reward, spent: number): string {
  const cost = `Списано ${pointsText(spent)}.`
  return isHidden ? cost : `«${title}» — ваша. ${cost}`
}
