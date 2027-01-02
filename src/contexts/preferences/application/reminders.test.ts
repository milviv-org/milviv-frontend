import { expect, it, vi } from 'vitest'

import type { NotificationPermission } from './ports'
import { createReminders } from './reminders'

function create(permission: NotificationPermission, isOn = false) {
  const browser = { permission, answer: permission }
  const notifications = {
    permission: () => browser.permission,
    ask: vi.fn(async () => (browser.permission = browser.answer)),
  }
  const state = {
    isOn: { value: isOn },
    isAsking: { value: false },
    permission: { value: permission },
  }
  return { browser, state, reminders: createReminders(notifications, state) }
}

it('включается только с разрешением браузера', async () => {
  const { browser, reminders } = create('default')
  browser.answer = 'granted'
  const enabling = reminders.enable()
  expect(reminders.status()).toBe('asking')
  await enabling
  expect(reminders.status()).toBe('on')
  reminders.disable()
  expect(reminders.status()).toBe('off')
})

it('если запрос закрыли без ответа, остаётся выключенным', async () => {
  const { reminders } = create('default')
  await reminders.enable()
  expect(reminders.status()).toBe('off')
})

it('замечает запрет и то, что его сняли', async () => {
  const { browser, state, reminders } = create('default')
  browser.answer = 'denied'
  await reminders.enable()
  expect(reminders.status()).toBe('denied')
  expect(state.isOn.value).toBe(false)

  browser.permission = 'granted'
  reminders.check()
  expect(reminders.status()).toBe('off')
})

it('отозванное в браузере разрешение выключает напоминания', () => {
  const { browser, reminders } = create('granted', true)
  expect(reminders.status()).toBe('on')
  browser.permission = 'denied'
  reminders.check()
  expect(reminders.status()).toBe('denied')
})
