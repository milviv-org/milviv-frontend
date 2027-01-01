import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { createBrowserRefreshEnvironment } from './browser-refresh-environment'

const fetchMock = vi.fn<typeof fetch>()
const { callRefresh } = createBrowserRefreshEnvironment('/api')

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

it.each([
  [204, 'refreshed'],
  [401, 'expired'],
])('ответ %i — это %s', async (status, outcome) => {
  fetchMock.mockResolvedValue(new Response(null, { status }))
  await expect(callRefresh()).resolves.toBe(outcome)
})

it('сбой сервера или сети не завершает сессию', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }))
  await expect(callRefresh()).rejects.toMatchObject({ code: 'UNEXPECTED' })

  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
  await expect(callRefresh()).rejects.toMatchObject({ code: 'NETWORK' })
})
