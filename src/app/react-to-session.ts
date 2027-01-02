import type { Router } from 'vue-router'

import type { IdentityEvents, Session } from '@/contexts/identity'
import type { Preferences } from '@/contexts/preferences'
import type { Rewards } from '@/contexts/rewards'
import type { EventBus } from '@/shared/kernel/event-bus'
import { toast } from '@/shared/ui'

import { returnAddress, returnQuery } from './return-address'

interface Participants {
  readonly events: EventBus<IdentityEvents>
  readonly session: Pick<Session, 'end'>
  readonly rewards: Pick<Rewards, 'clear'>
  readonly preferences: Pick<Preferences, 'stop'>
  readonly router: Router
  /** Канал между вкладками. Содержимое сообщения не важно: данные в нём не передаём. */
  readonly tabs: Pick<BroadcastChannel, 'postMessage' | 'onmessage'>
}

/** Что происходит в приложении при входе и выходе. */
export function reactToSession(participants: Participants): void {
  const { events, session, rewards, preferences, router, tabs } = participants

  // Сбой перехода покажет App.vue через router.onError.
  const open = (...target: Parameters<Router['replace']>) => {
    router.replace(...target).catch(() => undefined)
  }

  // Cookie общие: после входа или выхода в одной вкладке остальные показывают чужие данные.
  tabs.onmessage = () => session.end('other-tab')

  events.subscribe('signedIn', () => {
    toast.clear()
    tabs.postMessage(null)
    open(returnAddress(router.currentRoute.value.query.returnTo))
  })

  events.subscribe('signedOut', ({ reason }) => {
    rewards.clear()
    preferences.stop()
    toast.clear()
    if (reason !== 'other-tab') tabs.postMessage(null)
    if (reason !== 'expired') {
      open({ name: 'login' })
      return
    }
    open({ name: 'login', query: returnQuery(router.currentRoute.value.fullPath) })
    toast.show({
      kind: 'info',
      title: 'Сессия истекла',
      text: 'Войдите снова — вы вернётесь на ту же страницу.',
    })
  })
}
