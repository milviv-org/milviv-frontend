import type { EventBus } from '@/shared/kernel/event-bus'

import type { Plan } from '../domain/plan'
import { parsePlanDraft, type PlanDraft } from '../domain/plan-draft'
import type { PlanningEvents } from './events'
import type { PlanRepository } from './ports'

export interface PlanCommands {
  create(draft: PlanDraft): Promise<void>
  update(plan: Plan, draft: PlanDraft): Promise<void>
  /** Повторяющийся план исчезает из всех дней сразу. */
  remove(plan: Plan): Promise<void>
}

export function createPlanCommands(
  repository: PlanRepository,
  events: Pick<EventBus<PlanningEvents>, 'publish'>,
): PlanCommands {
  return {
    async create(draft) {
      await repository.create(parsePlanDraft(draft))
      events.publish('plansChanged', null)
    },
    async update({ id }, draft) {
      await repository.update(id, parsePlanDraft(draft))
      events.publish('plansChanged', null)
    },
    async remove({ id }) {
      await repository.remove(id)
      events.publish('plansChanged', null)
    },
  }
}
