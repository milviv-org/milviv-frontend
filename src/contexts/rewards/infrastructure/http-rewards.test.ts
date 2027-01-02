import { beforeEach, expect, it, vi } from 'vitest'

import type { HttpClient } from '@/shared/http/http-client'
import { AppError } from '@/shared/kernel/app-error'

import { withHiddenPassword } from './hidden-password-header'
import { createHttpPointsHistory } from './http-points-history'
import { createHttpRewardRepository } from './http-reward-repository'

const request = vi.fn()
const http = { request } as unknown as HttpClient
const hidden = { password: vi.fn<() => string | null>(), close: vi.fn() }
const rewards = createHttpRewardRepository(withHiddenPassword(http, hidden))

beforeEach(() => vi.resetAllMocks())

it('пароль отправляет заголовком, в адресе и теле его нет', async () => {
  hidden.password.mockReturnValue('secret-24')
  await rewards.create({ title: 'Массаж', description: '', cost: 2500, isHidden: true })
  expect(request).toHaveBeenCalledWith('POST', '/rewards', {
    body: { title: 'Массаж', description: null, cost: 2500, hidden: true },
    headers: { 'X-Hidden-Rewards-Password': 'secret-24' },
  })
})

it('пока скрытые закрыты, заголовка нет', async () => {
  hidden.password.mockReturnValue(null)
  await rewards.remove('r1')
  expect(request).toHaveBeenCalledWith('DELETE', '/rewards/r1', undefined)
})

it('если пароль сменили в другом месте, закрывает скрытые', async () => {
  hidden.password.mockReturnValue('old-pass')
  request.mockRejectedValue(new AppError('FORBIDDEN'))
  await expect(rewards.list()).rejects.toMatchObject({ code: 'FORBIDDEN' })
  expect(hidden.close).toHaveBeenCalledOnce()
})

it('из-за обрыва сети скрытые не закрывает', async () => {
  hidden.password.mockReturnValue('secret-24')
  request.mockRejectedValue(new AppError('NETWORK'))
  await expect(rewards.list()).rejects.toMatchObject({ code: 'NETWORK' })
  expect(hidden.close).not.toHaveBeenCalled()
})

it('достаёт название из истории, у скрытой награды его нет', async () => {
  const base = { amount: -1, taskId: null, rewardId: null, createdAt: '2026-10-11T12:00:00Z' }
  request.mockResolvedValue({
    items: [
      { ...base, id: 3, kind: 'REWARD_REDEEMED', reason: 'Reward redeemed: Кино: «Дюна»' },
      { ...base, id: 2, kind: 'REWARD_REDEEMED', reason: 'Hidden reward redeemed' },
      { ...base, id: 1, kind: 'TASK_COMPLETED', reason: 'Task completed: Читать', taskId: 't1' },
    ],
  })
  const { items } = await createHttpPointsHistory(http).list(1)
  expect(items.map(({ kind, title, sourceId }) => [kind, title, sourceId])).toEqual([
    ['reward', 'Кино: «Дюна»', null],
    ['reward', null, null],
    ['task', 'Читать', 't1'],
  ])
})
