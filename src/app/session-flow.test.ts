// @vitest-environment happy-dom
// Вход, выход и защита страниц вместе: настоящие роутер, сессия и шина, подставной только HTTP.
import { flushPromises } from '@vue/test-utils'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { createMemoryHistory } from 'vue-router'

import { createIdentity, type IdentityEvents } from '@/contexts/identity'
import { createRewards } from '@/contexts/rewards'
import { loadTasksPage } from '@/contexts/work'
import type { HttpClient } from '@/shared/http/http-client'
import { AppError } from '@/shared/kernel/app-error'
import { createEventBus } from '@/shared/kernel/event-bus'
import { toast } from '@/shared/ui'

import { reactToSession } from './react-to-session'
import { createAppRouter } from './router'

const anna = { id: '1', email: 'anna@example.ru', name: 'Анна' }
const boris = { id: '2', email: 'boris@example.ru', name: 'Борис' }
const credentials = { email: anna.email, password: 'milviv2026' }

// Страница грузится отдельным файлом. Ждём её заранее, чтобы тесты не зависели от скорости машины.
beforeAll(loadTasksPage, 30_000)
beforeEach(() => toast.clear())

/** `signedIn` — кого по cookie узнаёт сервер. */
async function start(address: string, signedIn: typeof anna | null) {
  const server = { user: signedIn, isOnline: true }
  const request = vi.fn(async (_method: string, path: string) => {
    if (!server.isOnline) throw new AppError('NETWORK')
    if (path === '/auth/login') return { user: (server.user = anna) }
    if (path === '/auth/logout') return (server.user = null)
    if (!server.user) throw new AppError('UNAUTHORIZED')
    return path === '/points/balance' ? { balance: 120 } : server.user
  })
  const http = { request } as unknown as HttpClient

  const events = createEventBus<IdentityEvents>()
  const session = createIdentity(http, events)
  const rewards = createRewards(http)
  const router = createAppRouter(session, createMemoryHistory())
  const tabs: Pick<BroadcastChannel, 'postMessage' | 'onmessage'> = {
    postMessage: vi.fn(),
    onmessage: null,
  }
  const preferences = { stop: vi.fn() }
  reactToSession({ events, session, rewards, preferences, router, tabs })

  await router.push(address)
  const currentAddress = () => router.currentRoute.value.fullPath
  const messageFromOtherTab = async () => {
    tabs.onmessage?.call({} as BroadcastChannel, new MessageEvent('message'))
    await flushPromises()
  }
  return {
    server,
    session,
    rewards,
    preferences,
    router,
    tabs,
    currentAddress,
    messageFromOtherTab,
  }
}

it('гостя отправляет на вход, а потом возвращает на нужную страницу', async () => {
  const app = await start('/tasks?status=done', null)
  expect(app.router.currentRoute.value).toMatchObject({
    name: 'login',
    query: { returnTo: '/tasks?status=done' },
  })

  await app.session.signIn(credentials)
  // Страница грузится отдельным файлом, одного такта мало.
  await vi.waitFor(() => expect(app.currentAddress()).toBe('/tasks?status=done'))
  expect(app.tabs.postMessage).toHaveBeenCalledOnce()
})

it('вошедшему страницу входа не показывает', async () => {
  const app = await start('/login', anna)
  expect(app.currentAddress()).toBe('/')
})

it('при выходе стирает баланс и уведомления, сообщает другим вкладкам', async () => {
  const app = await start('/tasks', anna)
  await app.rewards.balance.refresh()
  expect(app.rewards.balance.points.value).toBe(120)
  toast.show({ kind: 'success', title: 'Задача «Врач» выполнена' })

  await app.session.signOut()
  await flushPromises()
  expect(app.session.user.value).toBeNull()
  expect(app.rewards.balance.points.value).toBeNull()
  expect(app.preferences.stop).toHaveBeenCalledOnce()
  expect(toast.items.value).toEqual([])
  expect(app.currentAddress()).toBe('/login')
  expect(app.tabs.postMessage).toHaveBeenCalledOnce()
})

it('при выходе забывает пароль скрытых наград', async () => {
  const app = await start('/tasks', anna)
  await app.rewards.hidden.open('secret-24')
  expect(app.rewards.hidden.isOpen.value).toBe(true)

  app.session.end('expired')
  expect(app.rewards.hidden.isOpen.value).toBe(false)
})

it('об истёкшей сессии говорит и запоминает страницу', async () => {
  const app = await start('/goals', anna)
  app.server.user = null
  app.session.end('expired')
  await flushPromises()

  expect(app.currentAddress()).toBe('/login?returnTo=/goals')
  expect(toast.items.value).toMatchObject([{ title: 'Сессия истекла' }])
})

it('если в другой вкладке вошёл другой человек, показывает его данные', async () => {
  const app = await start('/goals', anna)
  app.server.user = boris
  await app.messageFromOtherTab()

  expect(app.session.user.value).toEqual(boris)
  expect(app.currentAddress()).toBe('/')
  expect(app.tabs.postMessage).not.toHaveBeenCalled()
})

it('без связи не решает, что пользователь вышел', async () => {
  const app = await start('/goals', anna)
  app.server.isOnline = false

  await expect(app.session.signOut()).rejects.toMatchObject({ code: 'NETWORK' })
  expect(app.session.user.value).toEqual(anna)
  expect(app.currentAddress()).toBe('/goals')
})
