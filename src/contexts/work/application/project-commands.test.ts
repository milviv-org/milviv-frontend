import { beforeEach, expect, it, vi } from 'vitest'

import { emptyProjectDraft } from '../domain/project-draft'
import { createProject } from '../domain/project-fixture'
import type { ProjectRepository } from './ports'
import { createProjectCommands } from './project-commands'

const repository = {
  create: vi.fn(),
  update: vi.fn(),
  complete: vi.fn(),
  cancel: vi.fn(),
  remove: vi.fn(),
}
const publish = vi.fn()
const commands = createProjectCommands(repository as unknown as ProjectRepository, { publish })

beforeEach(() => vi.resetAllMocks())

it('без названия на сервер не отправляет', async () => {
  await expect(commands.create({ ...emptyProjectDraft, title: '  ' })).rejects.toMatchObject({
    violations: [{ field: 'title' }],
  })
  expect(repository.create).not.toHaveBeenCalled()
  expect(publish).not.toHaveBeenCalled()
})

it('изменяет ту версию, которую видел пользователь', async () => {
  const saved = createProject({ title: 'Времена', version: 4 })
  repository.update.mockResolvedValue(saved)
  await commands.update(createProject({ version: 3 }), { ...emptyProjectDraft, title: ' Времена ' })

  expect(repository.update).toHaveBeenCalledWith(
    'p1',
    expect.objectContaining({ title: 'Времена' }),
    3,
  )
  expect(publish).toHaveBeenCalledWith('projectUpdated', { project: saved })
})

it.each(['complete', 'cancel'] as const)('%s сообщает о новом состоянии проекта', async (name) => {
  const closed = createProject({ status: name === 'complete' ? 'COMPLETED' : 'CANCELLED' })
  repository[name].mockResolvedValue(closed)
  await commands[name](createProject())
  expect(publish).toHaveBeenCalledWith('projectUpdated', { project: closed })
})

it('закрытый проект второй раз не закрывает', async () => {
  const closed = createProject({ status: 'COMPLETED' })
  await expect(commands.complete(closed)).rejects.toThrow()
  await expect(commands.cancel(closed)).rejects.toThrow()
  expect(repository.complete).not.toHaveBeenCalled()
  expect(repository.cancel).not.toHaveBeenCalled()
})

it('о неудавшемся удалении не сообщает', async () => {
  repository.remove.mockRejectedValue(new Error('сеть'))
  await expect(commands.remove(createProject())).rejects.toThrow('сеть')
  expect(publish).not.toHaveBeenCalled()
})
