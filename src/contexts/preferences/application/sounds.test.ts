import { beforeEach, expect, it, vi } from 'vitest'

import { NO_CHOICES, type SoundChoices } from '../domain/sound'
import { createSounds } from './sounds'

const repository = { read: vi.fn(), save: vi.fn() }
const player = { play: vi.fn(), stop: vi.fn() }
const chosen: SoundChoices = { ...NO_CHOICES, TASK_COMPLETED: 'fanfare' }

beforeEach(() => vi.resetAllMocks())

function create() {
  return createSounds(repository, player, { isOn: { value: true }, choices: { value: null } })
}

it('играет выбранный звук, а без выбора — звук по умолчанию', async () => {
  const sounds = create()
  sounds.play('TASK_COMPLETED')
  expect(player.play).toHaveBeenLastCalledWith('coin')

  repository.read.mockResolvedValue(chosen)
  await sounds.load()
  sounds.play('TASK_COMPLETED')
  expect(player.play).toHaveBeenLastCalledWith('fanfare')
})

it('выключенные звуки молчат, но в настройках их можно прослушать', async () => {
  const sounds = create()
  sounds.isOn.value = false
  sounds.play('TASK_CREATED')
  expect(player.play).not.toHaveBeenCalled()
  await sounds.preview('gong')
  expect(player.play).toHaveBeenCalledWith('gong')
})

it('ответ на сохранение меняет только своё событие', async () => {
  const sounds = create()
  repository.read.mockResolvedValue(chosen)
  await sounds.load()
  repository.save.mockResolvedValue({ ...NO_CHOICES, TASK_CREATED: 'drop' })
  await sounds.choose('TASK_CREATED', 'drop')
  expect(sounds.choices.value).toEqual({ ...chosen, TASK_CREATED: 'drop' })
})

it('ответ, который пришёл после выхода, ничего не меняет', async () => {
  const sounds = create()
  const answer = vi.fn<(value: SoundChoices) => void>()
  const promise = new Promise<SoundChoices>((resolve) => answer.mockImplementation(resolve))
  repository.read.mockReturnValue(promise)
  const loading = sounds.load()
  sounds.clear()
  answer(chosen)
  await loading
  expect(sounds.choices.value).toBeNull()
  expect(player.stop).toHaveBeenCalled()
})
