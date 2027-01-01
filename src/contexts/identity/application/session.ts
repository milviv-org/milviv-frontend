import { isAppError } from '@/shared/kernel/app-error'
import type { EventBus } from '@/shared/kernel/event-bus'

import {
  parseCredentials,
  parseRegistration,
  type Credentials,
  type Registration,
} from '../domain/credentials'
import type { User } from '../domain/user'
import type { IdentityEvents, SignOutReason } from './events'
import type { AuthGateway } from './ports'

export interface Session {
  readonly user: { readonly value: User | null }
  /** Узнаёт у сервера, выполнен ли вход. Запрос уходит один раз; после сбоя сети — повторяется. */
  restore(): Promise<User | null>
  signIn(credentials: Credentials): Promise<void>
  signUp(registration: Registration): Promise<void>
  /** Если сервер недоступен, бросает ошибку и оставляет вход: cookie удалить может только сервер. */
  signOut(): Promise<void>
  /** Сессии этой вкладки больше нет — забываем пользователя без запроса. */
  end(reason: Exclude<SignOutReason, 'user'>): void
}

/** `user` создаёт вызывающий: сценарию не важно, что за объектом следит Vue. */
export function createSession(
  gateway: AuthGateway,
  events: Pick<EventBus<IdentityEvents>, 'publish'>,
  user: { value: User | null },
): Session {
  let restoring: Promise<User | null> | null = null

  function open(signedIn: User) {
    user.value = signedIn
    restoring = Promise.resolve(signedIn)
    events.publish('signedIn', null)
  }

  function close(reason: SignOutReason) {
    const wasSignedIn = user.value !== null
    user.value = null
    // Другая вкладка могла не выйти, а сменить пользователя — тогда нужно спросить сервер.
    restoring = reason === 'other-tab' ? null : Promise.resolve(null)
    if (wasSignedIn) events.publish('signedOut', { reason })
  }

  async function load(): Promise<User | null> {
    try {
      user.value = await gateway.currentUser()
      return user.value
    } catch (error) {
      if (isAppError(error, 'UNAUTHORIZED')) return null
      restoring = null
      throw error
    }
  }

  return {
    user,
    restore: () => (restoring ??= load()),
    async signIn(credentials) {
      open(await gateway.signIn(parseCredentials(credentials)))
    },
    async signUp(registration) {
      open(await gateway.signUp(parseRegistration(registration)))
    },
    async signOut() {
      await gateway.signOut()
      close('user')
    },
    end: close,
  }
}
