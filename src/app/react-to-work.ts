import type { PlanningEvents } from '@/contexts/planning'
import type { Preferences } from '@/contexts/preferences'
import type { Rewards } from '@/contexts/rewards'
import type { StatisticsEvents } from '@/contexts/statistics'
import type { WorkEvents } from '@/contexts/work'
import type { EventBus } from '@/shared/kernel/event-bus'

const TASK_EVENTS = ['taskCreated', 'taskUpdated', 'taskCompleted', 'taskRemoved'] as const
/** После чего меняется календарь: в нём сроки и выполненные задачи. */
const CALENDAR_EVENTS = [
  ...TASK_EVENTS,
  'projectCreated',
  'projectUpdated',
  'projectRemoved',
] as const
/** В статистике есть ещё и цели. */
const STATISTICS_EVENTS = [...CALENDAR_EVENTS, 'goalCreated', 'goalUpdated', 'goalRemoved'] as const

interface Participants {
  readonly events: {
    readonly work: Pick<EventBus<WorkEvents>, 'subscribe'>
    readonly planning: Pick<EventBus<PlanningEvents>, 'publish'>
    readonly statistics: Pick<EventBus<StatisticsEvents>, 'publish'>
  }
  readonly balance: Pick<Rewards['balance'], 'refresh'>
  readonly preferences: Pick<Preferences, 'tasksChanged'> & {
    readonly sounds: Pick<Preferences['sounds'], 'play'>
  }
}

/** Что происходит в других контекстах, когда меняются задачи, проекты и цели. */
export function reactToWork({ events, balance, preferences }: Participants): void {
  const { work, planning, statistics } = events
  const { sounds, tasksChanged } = preferences

  work.subscribe('taskCompleted', () => void balance.refresh())

  work.subscribe('taskCreated', () => sounds.play('TASK_CREATED'))
  work.subscribe('taskCompleted', () => sounds.play('TASK_COMPLETED'))
  work.subscribe('taskCancelled', () => sounds.play('TASK_CANCELLED'))

  for (const name of TASK_EVENTS) work.subscribe(name, () => tasksChanged())
  for (const name of CALENDAR_EVENTS) {
    work.subscribe(name, () => planning.publish('workChanged', null))
  }
  for (const name of STATISTICS_EVENTS) {
    work.subscribe(name, () => statistics.publish('workChanged', null))
  }
}
