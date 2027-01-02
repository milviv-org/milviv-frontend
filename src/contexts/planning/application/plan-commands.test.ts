import { expect, it, vi } from 'vitest'

import { emptyPlanDraft } from '../domain/plan-draft'
import { createPlan } from '../domain/plan-fixture'
import { createPlanCommands } from './plan-commands'

function setup() {
  const repository = { ofTask: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() }
  const publish = vi.fn()
  return { repository, publish, commands: createPlanCommands(repository, { publish }) }
}
const draft = { ...emptyPlanDraft, title: ' Бег ', date: '2026-10-22' }

it('сообщает об изменении только после ответа сервера', async () => {
  const { commands, repository, publish } = setup()
  repository.create.mockImplementation(() => expect(publish).not.toHaveBeenCalled())
  await commands.create(draft)
  expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Бег' }))
  expect(publish).toHaveBeenCalledExactlyOnceWith('plansChanged', null)
})

it('неверный черновик не отправляет', async () => {
  const { commands, repository, publish } = setup()
  const broken = { ...draft, timeTo: '10:00' }
  await expect(commands.update(createPlan(), broken)).rejects.toMatchObject({ code: 'VALIDATION' })
  expect(repository.update).not.toHaveBeenCalled()
  expect(publish).not.toHaveBeenCalled()
})

it('если удалить не вышло, событие не публикует', async () => {
  const { commands, repository, publish } = setup()
  repository.remove.mockRejectedValue(new Error())
  await expect(commands.remove(createPlan())).rejects.toThrow()
  expect(publish).not.toHaveBeenCalled()
})
