import type { EventBus } from '@/shared/kernel/event-bus'

import type { Goal } from '../domain/goal'
import { parseGoalDraft, type GoalDraft } from '../domain/goal-draft'
import type { WorkEvents } from './events'
import type { GoalRepository } from './ports'

export interface GoalCommands {
  create(draft: GoalDraft): Promise<void>
  /** Бросает `CONFLICT`, если цель успели изменить в другом месте. */
  update(goal: Goal, draft: GoalDraft): Promise<void>
  /** Проекты и задачи цели остаются, но без цели. */
  remove(goal: Goal): Promise<void>
}

export function createGoalCommands(
  repository: GoalRepository,
  events: Pick<EventBus<WorkEvents>, 'publish'>,
): GoalCommands {
  return {
    async create(draft) {
      const goal = await repository.create(parseGoalDraft(draft))
      events.publish('goalCreated', { goal })
    },
    async update({ id, version }, draft) {
      const goal = await repository.update(id, parseGoalDraft(draft), version)
      events.publish('goalUpdated', { goal })
    },
    async remove({ id }) {
      await repository.remove(id)
      events.publish('goalRemoved', { goalId: id })
    },
  }
}
