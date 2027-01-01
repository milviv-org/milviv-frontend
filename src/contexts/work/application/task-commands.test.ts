import { beforeEach, expect, it, vi } from 'vitest'

import { AppError } from '@/shared/kernel/app-error'

import { emptyDraft } from '../domain/task-draft'
import { createTask } from '../domain/task-fixture'
import type { TaskRepository } from './ports'
import { createTaskCommands } from './task-commands'

const repository = {
  list: vi.fn<TaskRepository['list']>(),
  get: vi.fn<TaskRepository['get']>(),
  create: vi.fn<TaskRepository['create']>(),
  update: vi.fn<TaskRepository['update']>(),
  remove: vi.fn<TaskRepository['remove']>(),
  complete: vi.fn<TaskRepository['complete']>(),
  cancel: vi.fn<TaskRepository['cancel']>(),
}
const publish = vi.fn()
const commands = createTaskCommands(repository, { publish })
const draft = { ...emptyDraft, title: 'Читать' }

beforeEach(() => vi.resetAllMocks())

it('неверный черновик не уходит на сервер', async () => {
  await expect(commands.create(emptyDraft, null)).rejects.toMatchObject({ code: 'VALIDATION' })
  await expect(commands.update(createTask(), emptyDraft, null)).rejects.toMatchObject({
    code: 'VALIDATION',
  })
  expect(repository.create).not.toHaveBeenCalled()
  expect(repository.update).not.toHaveBeenCalled()
})

it('изменяет ту версию задачи, которую видел пользователь', async () => {
  const updated = createTask({ version: 8 })
  repository.update.mockResolvedValue(updated)

  await commands.update(createTask({ version: 7 }), draft, null)
  expect(repository.update).toHaveBeenCalledWith('task-1', draft, 7)
  expect(publish).toHaveBeenCalledExactlyOnceWith('taskUpdated', { task: updated })
})

it('после выполнения сообщает, сколько баллов начислено', async () => {
  const result = { task: createTask({ status: 'COMPLETED' }), pointsAwarded: 8 }
  repository.complete.mockResolvedValue(result)

  await commands.complete(createTask())
  expect(publish).toHaveBeenCalledExactlyOnceWith('taskCompleted', result)
})

it('если выполнить не удалось, события нет', async () => {
  repository.complete.mockRejectedValue(new AppError('NETWORK'))
  await expect(commands.complete(createTask())).rejects.toMatchObject({ code: 'NETWORK' })
  expect(publish).not.toHaveBeenCalled()
})

it.each(['COMPLETED', 'CANCELLED'] as const)(
  'задачу %s нельзя выполнить и отменить',
  async (status) => {
    await expect(commands.complete(createTask({ status }))).rejects.toMatchObject({
      code: 'CONFLICT',
    })
    await expect(commands.cancel(createTask({ status }))).rejects.toMatchObject({
      code: 'CONFLICT',
    })
    expect(repository.complete).not.toHaveBeenCalled()
    expect(repository.cancel).not.toHaveBeenCalled()
  },
)
