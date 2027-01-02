import type { App } from 'vue'
import { createWebHistory } from 'vue-router'

import { createIdentity, provideSession, type IdentityEvents } from '@/contexts/identity'
import {
  createPlanning,
  providePlanning,
  TaskPlans,
  type PlanningEvents,
} from '@/contexts/planning'
import {
  createReflection,
  provideReflection,
  ReflectionOffer,
  TaskReflection,
} from '@/contexts/reflection'
import { createRewards, provideRewards } from '@/contexts/rewards'
import { createStatistics, provideStatistics, type StatisticsEvents } from '@/contexts/statistics'
import { createWork, provideWork, type WorkEvents } from '@/contexts/work'
import { createBrowserRefreshEnvironment } from '@/shared/http/browser-refresh-environment'
import { createHttpClient } from '@/shared/http/http-client'
import { createSessionRefresher } from '@/shared/http/session-refresher'
import { createEventBus } from '@/shared/kernel/event-bus'

import { reactToSession } from './react-to-session'
import { createAppRouter } from './router'

const API = '/api'

/** После чего меняется календарь: в нём сроки и выполненные задачи. */
const CALENDAR_EVENTS = [
  'taskCreated',
  'taskUpdated',
  'taskCompleted',
  'taskRemoved',
  'projectCreated',
  'projectUpdated',
  'projectRemoved',
] as const
/** В статистике есть ещё и цели. */
const STATISTICS_EVENTS = [...CALENDAR_EVENTS, 'goalCreated', 'goalUpdated', 'goalRemoved'] as const

/** Единственное место, где модули узнают друг о друге. */
export function compose(app: App): void {
  const http = createHttpClient({
    baseUrl: API,
    refreshSession: createSessionRefresher(createBrowserRefreshEnvironment(API)),
    onSessionExpired: () => session.end('expired'),
  })
  const identityEvents = createEventBus<IdentityEvents>()
  const workEvents = createEventBus<WorkEvents>()
  const planningEvents = createEventBus<PlanningEvents>()
  const statisticsEvents = createEventBus<StatisticsEvents>()

  const session = createIdentity(http, identityEvents)
  const rewards = createRewards(http)
  const work = createWork({
    http,
    events: workEvents,
    panels: {
      afterCompletion: ReflectionOffer,
      plansSection: TaskPlans,
      reflectionSection: TaskReflection,
    },
  })
  const planning = createPlanning({
    http,
    events: planningEvents,
    completeTask: async (id) => work.commands.tasks.complete(await work.tasks.get(id)),
  })
  const router = createAppRouter(session, createWebHistory())

  reactToSession({
    events: identityEvents,
    session,
    rewards,
    router,
    tabs: new BroadcastChannel('milviv:session'),
  })

  workEvents.subscribe('taskCompleted', () => void rewards.balance.refresh())
  for (const name of CALENDAR_EVENTS) {
    workEvents.subscribe(name, () => planningEvents.publish('workChanged', null))
  }

  for (const name of STATISTICS_EVENTS) {
    workEvents.subscribe(name, () => statisticsEvents.publish('workChanged', null))
  }

  provideSession(app, session)
  provideRewards(app, rewards)
  provideWork(app, work)
  providePlanning(app, planning)
  provideReflection(app, createReflection(http))
  provideStatistics(app, createStatistics({ http, events: statisticsEvents }))
  app.use(router)
}
