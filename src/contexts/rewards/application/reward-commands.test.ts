import { beforeEach, expect, it, vi } from 'vitest'

import { AppError } from '@/shared/kernel/app-error'

import { emptyRewardDraft, rewardDraftOf } from '../domain/reward-draft'
import { createReward } from '../domain/reward-fixture'
import type { RewardRepository } from './ports'
import { createRewardCommands } from './reward-commands'

const repository = { create: vi.fn(), update: vi.fn(), redeem: vi.fn() }
const balance = { set: vi.fn(), refresh: vi.fn() }
const commands = createRewardCommands(repository as unknown as RewardRepository, balance)
const reward = createReward({ version: 3 })

beforeEach(() => vi.resetAllMocks())

it('после получения сразу показывает баланс из ответа', async () => {
  repository.redeem.mockResolvedValue({ pointsSpent: 800, balance: 448 })
  await expect(commands.redeem(reward)).resolves.toBe(800)
  expect(balance.set).toHaveBeenCalledWith(448)
  expect(balance.refresh).not.toHaveBeenCalled()
})

it('если баллов не хватило, уточняет баланс', async () => {
  repository.redeem.mockRejectedValue(new AppError('CONFLICT'))
  await expect(commands.redeem(reward)).rejects.toMatchObject({ code: 'CONFLICT' })
  expect(balance.refresh).toHaveBeenCalledOnce()
})

it('изменяет ту версию, которую видел пользователь', async () => {
  await commands.update(reward, rewardDraftOf(reward))
  expect(repository.update).toHaveBeenCalledWith('r1', expect.objectContaining({ cost: 800 }), 3)
})

it('неверный черновик не отправляет', async () => {
  await expect(commands.create(emptyRewardDraft)).rejects.toMatchObject({ code: 'VALIDATION' })
  expect(repository.create).not.toHaveBeenCalled()
})
