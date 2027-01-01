import { expect, it, vi } from 'vitest'

import {
  createSessionRefresher,
  type RefreshEnvironment,
  type RefreshOutcome,
} from './session-refresher'

function createEnvironment(overrides: Partial<RefreshEnvironment> = {}): RefreshEnvironment {
  return {
    callRefresh: vi.fn(async (): Promise<RefreshOutcome> => 'refreshed'),
    withLock: (task) => task(),
    lastRefreshedAt: () => 0,
    rememberRefresh: vi.fn(),
    ...overrides,
  }
}

it('параллельные запросы вкладки обновляют сессию один раз', async () => {
  const environment = createEnvironment()
  const refresh = createSessionRefresher(environment)

  await expect(Promise.all([refresh(1), refresh(2), refresh(3)])).resolves.toEqual([
    'refreshed',
    'refreshed',
    'refreshed',
  ])
  expect(environment.callRefresh).toHaveBeenCalledOnce()
  expect(environment.rememberRefresh).toHaveBeenCalledOnce()
})

it('не обновляет повторно, если это уже сделала другая вкладка', async () => {
  const environment = createEnvironment({ lastRefreshedAt: () => 200 })

  await expect(createSessionRefresher(environment)(100)).resolves.toBe('refreshed')
  expect(environment.callRefresh).not.toHaveBeenCalled()
})

it('сообщает, что сессия истекла, и не запоминает обновление', async () => {
  const environment = createEnvironment({ callRefresh: async () => 'expired' })

  await expect(createSessionRefresher(environment)(1)).resolves.toBe('expired')
  expect(environment.rememberRefresh).not.toHaveBeenCalled()
})

it('после сбоя сети следующая попытка возможна', async () => {
  const callRefresh = vi
    .fn<RefreshEnvironment['callRefresh']>()
    .mockRejectedValueOnce(new Error('сеть'))
    .mockResolvedValueOnce('refreshed')
  const refresh = createSessionRefresher(createEnvironment({ callRefresh }))

  await expect(refresh(1)).rejects.toThrow('сеть')
  await expect(refresh(2)).resolves.toBe('refreshed')
})
