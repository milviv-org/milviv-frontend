// @vitest-environment happy-dom
// Скрытые награды на настоящей странице: подставные только сервер и роутер.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { defineComponent, h, type App } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

import type { HttpClient } from '@/shared/http/http-client'
import { AppUiProvider, toast } from '@/shared/ui'

import { createRewards, provideRewards } from '..'
import RewardsPage from './RewardsPage.vue'

enableAutoUnmount(afterEach)

const PASSWORD = 'secret-24'
const MINUTE = 60_000
const cinema = { id: 'r1', title: 'Поход в кино', description: null, cost: 800, version: 1 }
const massage = { ...cinema, id: 'r2', title: 'Массаж', cost: 1000, hidden: true }

let isTabHidden = false
beforeEach(() => {
  vi.useFakeTimers()
  toast.clear()
  isTabHidden = false
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() =>
    isTabHidden ? 'hidden' : 'visible',
  )
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

async function respond(method: string, path: string, options?: { headers?: object }) {
  const isOpen = JSON.stringify(options?.headers ?? {}).includes(PASSWORD)
  if (path === '/points/balance') return { balance: 1248 }
  if (path === '/rewards/hidden/password') return { set: true }
  if (path.endsWith('/redeem')) return { pointsSpent: 1000, balance: 248 }
  return method === 'GET' ? { items: [cinema, ...(isOpen ? [massage] : [])] } : undefined
}

async function openPage() {
  const rewards = createRewards({ request: vi.fn(respond) } as unknown as HttpClient)
  await rewards.balance.refresh()
  const Empty = { render: () => null }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['rewards', 'hidden-rewards', 'tasks'].map((name) => ({
      path: `/${name}`,
      name,
      component: Empty,
    })),
  })
  await router.push('/rewards')
  const Root = defineComponent(() => () => h(AppUiProvider, () => h(RewardsPage)))
  const page = mount(Root, {
    attachTo: document.body,
    global: { plugins: [router, (app: App) => provideRewards(app, rewards)] },
  })
  await flushPromises()
  return { page, rewards }
}

async function openUnlocked() {
  const opened = await openPage()
  await opened.rewards.hidden.open(PASSWORD)
  await flushPromises()
  return opened
}

function find<Found extends HTMLElement>(selector: string): Found {
  const found = document.querySelector<Found>(selector)
  if (!found) throw new Error(`Нет элемента ${selector}`)
  return found
}

const button = (name: string) => {
  const found = [...document.querySelectorAll<HTMLElement>('button')].find(
    (item) => (item.getAttribute('aria-label') ?? item.textContent).trim() === name,
  )
  if (!found) throw new Error(`Нет кнопки «${name}»`)
  return found
}
const screen = () => document.body.textContent

async function switchTab(hidden: boolean) {
  isTabHidden = hidden
  document.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
}

it('скрытые видны только после ввода пароля, «Закрыть» их убирает', async () => {
  await openPage()
  expect(screen()).toContain('Поход в кино')
  expect(screen()).not.toContain('Массаж')

  button('Открыть').click()
  await flushPromises()
  const input = find<HTMLInputElement>('input[type="password"]')
  expect(input.autocomplete).toBe('off')
  input.value = PASSWORD
  input.dispatchEvent(new Event('input'))
  input.form?.dispatchEvent(new Event('submit', { cancelable: true }))
  await flushPromises()
  expect(screen()).toContain('Массаж')

  button('Закрыть скрытые награды').click()
  await flushPromises()
  expect(screen()).not.toContain('Массаж')
})

it('закрывает через пять минут без действий, но не раньше', async () => {
  await openUnlocked()
  await vi.advanceTimersByTimeAsync(4 * MINUTE)
  window.dispatchEvent(new Event('mousemove'))
  await vi.advanceTimersByTimeAsync(4 * MINUTE)
  expect(screen()).toContain('Массаж')

  await vi.advanceTimersByTimeAsync(2 * MINUTE)
  expect(screen()).not.toContain('Массаж')
})

it('открытый вопрос останавливает отсчёт', async () => {
  const { rewards } = await openUnlocked()
  button('Получить «Массаж» за 1\u00a0000 баллов').click()
  await vi.advanceTimersByTimeAsync(20 * MINUTE)
  expect(rewards.hidden.isOpen.value).toBe(true)
})

it('сворачивание вкладки стирает скрытые вместе с открытым вопросом', async () => {
  const { rewards } = await openUnlocked()
  button('Получить «Массаж» за 1\u00a0000 баллов').click()
  await flushPromises()
  expect(screen()).toContain('Получить «Массаж»?')

  await switchTab(true)
  expect(document.body.innerHTML).not.toContain('Массаж')
  expect(rewards.hidden.isOpen.value).toBe(false)
})

it('форма с правками скрытой награды закрывается, о потере говорит при возвращении', async () => {
  await openUnlocked()
  button('Создать награду').click()
  await flushPromises()
  find('[role="checkbox"]').click()
  await flushPromises()

  await switchTab(true)
  expect(document.querySelector('[role="dialog"]')).toBeNull()
  expect(toast.items.value).toEqual([])

  await switchTab(false)
  expect(toast.items.value).toMatchObject([{ title: 'Скрытые награды закрыты' }])
})

it('форма обычной награды при сворачивании вкладки остаётся', async () => {
  await openUnlocked()
  button('Создать награду').click()
  await flushPromises()
  await switchTab(true)
  await switchTab(false)
  expect(document.querySelector('[role="dialog"]')).not.toBeNull()
  expect(document.querySelector('[role="checkbox"]')?.hasAttribute('disabled')).toBe(true)
})

it('уведомление о получении скрытую награду не называет', async () => {
  const { rewards } = await openUnlocked()
  button('Получить «Массаж» за 1\u00a0000 баллов').click()
  await flushPromises()
  button('Получить').click()
  await flushPromises()

  expect(rewards.balance.points.value).toBe(248)
  expect(toast.items.value).toMatchObject([{ title: 'Награда получена' }])
  expect(JSON.stringify(toast.items.value)).not.toContain('Массаж')
})

it('уход со страницы закрывает скрытые', async () => {
  const { page, rewards } = await openUnlocked()
  page.unmount()
  expect(rewards.hidden.isOpen.value).toBe(false)
})
