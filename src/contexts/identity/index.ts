import { shallowRef } from 'vue'

import type { HttpClient } from '@/shared/http/http-client'
import type { EventBus } from '@/shared/kernel/event-bus'

import type { IdentityEvents } from './application/events'
import { createSession, type Session } from './application/session'
import type { User } from './domain/user'
import { createHttpAuthGateway } from './infrastructure/http-auth-gateway'

export type { IdentityEvents, Session, User }
export { provideSession, useSession } from './ui/session-injection'

export function createIdentity(http: HttpClient, events: EventBus<IdentityEvents>): Session {
  return createSession(createHttpAuthGateway(http), events, shallowRef<User | null>(null))
}

// Вошедшему пользователю эти страницы не нужны, поэтому грузятся отдельно.
export const loadLoginPage = () => import('./ui/LoginPage.vue')
export const loadRegisterPage = () => import('./ui/RegisterPage.vue')
