import { useItemActions } from '@/shared/ui'

import type { Plan } from '../domain/plan'
import { usePlanning } from './planning-injection'

export interface RemovalQuestion {
  readonly plan: Plan
  readonly failure: string
}

/** Удаление плана. Вопрос показывает PlanRemovalConfirm. */
export function usePlanRemoval(onRemoved?: () => void) {
  const { commands } = usePlanning()
  const itemActions = useItemActions<RemovalQuestion>()

  return {
    itemActions,
    askRemove: (plan: Plan) =>
      itemActions.ask(plan.id, { plan, failure: 'Не удалось удалить план' }, async () => {
        await commands.remove(plan)
        onRemoved?.()
      }),
  }
}
