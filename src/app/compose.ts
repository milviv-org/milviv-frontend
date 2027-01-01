import type { App } from 'vue'
import { createWebHistory } from 'vue-router'

import { createIdentity, provideSession, type IdentityEvents } from '@/contexts/identity'
import { createRewards, providePointsBalance } from '@/contexts/rewards'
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

  const session = createIdentity(http, identityEvents)
  const balance = createRewards(http)
  const router = createAppRouter(session, createWebHistory())

  reactToSession({
    events: identityEvents,
    session,
    balance,
    router,
    tabs: new BroadcastChannel('milviv:session'),
  })

  provideSession(app, session)
  providePointsBalance(app, balance)
  app.use(router)
}
