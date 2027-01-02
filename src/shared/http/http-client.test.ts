import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createHttpClient } from './http-client'
import type { RefreshSession } from './session-refresher'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => vi.stubGlobal('fetch', fetchMock))
afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

const json = (status: number, body: unknown) => Response.json(body, { status })

function createClient(refreshSession: RefreshSession = async () => 'refreshed') {
  const onSessionExpired = vi.fn()
  const client = createHttpClient({ baseUrl: '/api', refreshSession, onSessionExpired })
  return { client, onSessionExpired }
}

it('отправляет JSON и только заданные параметры адреса', async () => {
  fetchMock.mockResolvedValue(json(200, { ok: true }))

  await expect(
    createClient().client.request('POST', '/tasks', {
      query: { limit: 20, goalId: null, status: undefined },
      body: { title: 'Читать' },
    }),
  ).resolves.toEqual({ ok: true })

  expect(fetchMock).toHaveBeenCalledWith(
    '/api/tasks?limit=20',
    expect.objectContaining({
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      body: '{"title":"Читать"}',
    }),
  )
})

it('добавляет заголовки запроса к своим', async () => {
  fetchMock.mockResolvedValue(json(200, {}))
  await createClient().client.request('POST', '/rewards', { body: {}, headers: { 'X-Key': '1' } })
  expect(fetchMock.mock.lastCall?.[1]?.headers).toEqual({
    'X-Key': '1',
    'Content-Type': 'application/json',
  })
})

it('ответ 204 не разбирает как JSON', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
  await expect(createClient().client.request('DELETE', '/tasks/1')).resolves.toBeUndefined()
})

describe('401', () => {
  it('обновляет сессию и повторяет запрос', async () => {
    fetchMock.mockResolvedValueOnce(json(401, {})).mockResolvedValueOnce(json(200, { id: '1' }))
    const { client, onSessionExpired } = createClient()

    await expect(client.request('GET', '/auth/me')).resolves.toEqual({ id: '1' })
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it('повторяет запрос только один раз', async () => {
    fetchMock.mockImplementation(async () => json(401, {}))

    const { client, onSessionExpired } = createClient()
    await expect(client.request('GET', '/tasks')).rejects.toMatchObject({ code: 'UNAUTHORIZED' })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(onSessionExpired).toHaveBeenCalledOnce()
  })

  it('сообщает, что сессия истекла', async () => {
    fetchMock.mockResolvedValue(json(401, {}))
    const { client, onSessionExpired } = createClient(async () => 'expired')

    await expect(client.request('GET', '/tasks')).rejects.toMatchObject({ code: 'UNAUTHORIZED' })
    expect(onSessionExpired).toHaveBeenCalledOnce()
  })

  it('в анонимном запросе не трогает сессию', async () => {
    fetchMock.mockResolvedValue(json(401, {}))
    const refresh = vi.fn<RefreshSession>()

    await expect(
      createClient(refresh).client.request('POST', '/auth/login', { anonymous: true }),
    ).rejects.toMatchObject({ code: 'UNAUTHORIZED' })
    expect(refresh).not.toHaveBeenCalled()
  })
})

describe('ошибки', () => {
  it('передаёт нарушения по полям', async () => {
    const errors = [{ field: 'deadline', message: 'Слишком поздно' }]
    fetchMock.mockResolvedValue(json(400, { extension: { errors } }))

    await expect(createClient().client.request('POST', '/tasks')).rejects.toMatchObject({
      code: 'VALIDATION',
      violations: errors,
    })
  })

  it('не падает, если тело ошибки — не JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<html>', { status: 502 }))
    await expect(createClient().client.request('GET', '/tasks')).rejects.toMatchObject({
      code: 'UNEXPECTED',
    })
  })

  it('обрыв сети — NETWORK', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(createClient().client.request('GET', '/tasks')).rejects.toMatchObject({
      code: 'NETWORK',
    })
  })

  it('отмена запроса не превращается в ошибку сети', async () => {
    const abort = new DOMException('Aborted', 'AbortError')
    fetchMock.mockRejectedValue(abort)
    await expect(
      createClient().client.request('GET', '/tasks', { signal: AbortSignal.abort() }),
    ).rejects.toBe(abort)
  })
})
