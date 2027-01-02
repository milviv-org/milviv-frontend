import { beforeEach, expect, it, vi } from 'vitest'

import type { Goal } from '../domain/goal'
import { emptyGoalDraft } from '../domain/goal-draft'
import { createGoalCommands } from './goal-commands'
import type { GoalRepository } from './ports'

const repository = { create: vi.fn(), update: vi.fn(), remove: vi.fn() }
const publish = vi.fn()
const commands = createGoalCommands(repository as unknown as GoalRepository, { publish })
const goal: Goal = { id: 'g1', title: 'Английский', description: null, version: 2 }

beforeEach(() => vi.resetAllMocks())

it('изменяет ту версию, которую видел пользователь', async () => {
  repository.update.mockResolvedValue(goal)
  await commands.update(goal, { ...emptyGoalDraft, title: 'Английский' })
  expect(repository.update).toHaveBeenCalledWith('g1', expect.anything(), 2)
  expect(publish).toHaveBeenCalledWith('goalUpdated', { goal })
})

it('без названия на сервер не отправляет', async () => {
  await expect(commands.create(emptyGoalDraft)).rejects.toMatchObject({
    violations: [{ field: 'title' }],
  })
  expect(repository.create).not.toHaveBeenCalled()
})

it('сообщает, какую цель удалили', async () => {
  await commands.remove(goal)
  expect(publish).toHaveBeenCalledWith('goalRemoved', { goalId: 'g1' })
})
