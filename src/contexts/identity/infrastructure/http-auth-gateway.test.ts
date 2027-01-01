import { expect, it, vi } from 'vitest'

import type { HttpClient } from '@/shared/http/http-client'
import { AppError } from '@/shared/kernel/app-error'

import { createHttpAuthGateway } from './http-auth-gateway'

const anna = { id: '1', email: 'anna@example.ru', name: 'Анна' }
const credentials = { email: anna.email, password: 'milviv2026' }

function createGateway(answer: () => Promise<unknown>) {
  const request = vi.fn(answer)
  return { request, gateway: createHttpAuthGateway({ request } as unknown as HttpClient) }
}

it('вход и регистрация не пытаются обновить сессию', async () => {
  const { request, gateway } = createGateway(async () => ({ user: anna }))

  await expect(gateway.signIn(credentials)).resolves.toEqual(anna)
  await expect(gateway.signUp({ ...credentials, name: 'Анна' })).resolves.toEqual(anna)

  expect(request.mock.calls).toEqual([
    ['POST', '/auth/login', { body: credentials, anonymous: true }],
    ['POST', '/auth/register', { body: { ...credentials, name: 'Анна' }, anonymous: true }],
  ])
})

it('занятый email — ошибка поля, остальное не меняется', async () => {
  const signUp = (code: 'CONFLICT' | 'NETWORK') =>
    createGateway(() => Promise.reject(new AppError(code))).gateway.signUp({
      ...credentials,
      name: 'Анна',
    })

  await expect(signUp('CONFLICT')).rejects.toMatchObject({ violations: [{ field: 'email' }] })
  await expect(signUp('NETWORK')).rejects.toMatchObject({ code: 'NETWORK', violations: [] })
})
