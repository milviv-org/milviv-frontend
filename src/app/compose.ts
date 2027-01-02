import type { App } from 'vue'
import { createWebHistory } from 'vue-router'

import { createIdentity, provideSession, type IdentityEvents } from '@/contexts/identity'
import {
  createReflection,
  provideReflection,
  ReflectionOffer,
  TaskReflection,
} from '@/contexts/reflection'
import { createRewards, provideRewards } from '@/contexts/rewards'
import { createWork, provideWork, type WorkEvents } from '@/contexts/work'
import { createBrowserRefreshEnvironment } from '@/shared/http/browser-refresh-environment'
import { createHttpClient } from '@/shared/http/http-client'
import { createSessionRefresher } from '@/shared/http/session-refresher'
import { createEventBus } from '@/shared/kernel/event-bus'

import { reactToSession } from './react-to-session'
import { createAppRouter } from './router'

const API = '/api'

/** Единственное место, где модули узнают друг о друге. */
export function compose(app: App): void {
  const http = createHttpClient({
    baseUrl: API,
    refreshSession: createSessionRefresher(createBrowserRefreshEnvironment(API)),
    onSessionExpired: () => session.end('expired'),
  })
  const identityEvents = createEventBus<IdentityEvents>()
  const workEvents = createEventBus<WorkEvents>()

  const session = createIdentity(http, identityEvents)
  const rewards = createRewards(http)
  const work = createWork({
    http,
    events: workEvents,
    panels: { afterCompletion: ReflectionOffer, onTaskPage: TaskReflection },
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

  provideSession(app, session)
  provideRewards(app, rewards)
  provideWork(app, work)
  provideReflection(app, createReflection(http))
  app.use(router)
}
