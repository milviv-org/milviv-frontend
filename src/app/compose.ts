import type { App } from 'vue'
import { createWebHistory } from 'vue-router'

import { createIdentity, provideSession, type IdentityEvents } from '@/contexts/identity'
import {
  createPlanning,
  providePlanning,
  TaskPlans,
  type PlanningEvents,
} from '@/contexts/planning'
import { createPreferences, providePreferences } from '@/contexts/preferences'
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
import { createHttpClient, type HttpClient } from '@/shared/http/http-client'
import { createSessionRefresher } from '@/shared/http/session-refresher'
import { createEventBus } from '@/shared/kernel/event-bus'

import { reactToSession } from './react-to-session'
import { reactToWork } from './react-to-work'
import { createAppRouter } from './router'

/** Единственное место, где модули узнают друг о друге. */
export function compose(app: App): void {
  const http = createApiClient(() => session.end('expired'))
  const events = {
    identity: createEventBus<IdentityEvents>(),
    work: createEventBus<WorkEvents>(),
    planning: createEventBus<PlanningEvents>(),
    statistics: createEventBus<StatisticsEvents>(),
  }

  const session = createIdentity(http, events.identity)
  const rewards = createRewards(http)
  const work = createWork({
    http,
    events: events.work,
    panels: {
      afterCompletion: ReflectionOffer,
      plansSection: TaskPlans,
      reflectionSection: TaskReflection,
    },
  })
  const planning = createPlanning({
    http,
    events: events.planning,
    completeTask: async (id) => work.commands.tasks.complete(await work.tasks.get(id)),
  })
  const router = createAppRouter(session, createWebHistory())
  const preferences = createPreferences({
    http,
    readActiveTasks: work.readActiveTasks,
    openTask: (id) => void router.push({ name: 'task', params: { id } }),
  })

  reactToSession({
    events: events.identity,
    session,
    rewards,
    preferences,
    router,
    tabs: new BroadcastChannel('milviv:session'),
  })

  reactToWork({ events, balance: rewards.balance, preferences })

  provideSession(app, session)
  provideRewards(app, rewards)
  provideWork(app, work)
  providePlanning(app, planning)
  providePreferences(app, preferences)
  provideReflection(app, createReflection(http))
  provideStatistics(app, createStatistics({ http, events: events.statistics }))
  app.use(router)
}

function createApiClient(onSessionExpired: () => void): HttpClient {
  const baseUrl = '/api'
  const refreshSession = createSessionRefresher(createBrowserRefreshEnvironment(baseUrl))
  return createHttpClient({ baseUrl, refreshSession, onSessionExpired })
}
