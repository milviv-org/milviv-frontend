import {
  NO_CHOICES,
  soundOf,
  type Sound,
  type SoundChoices,
  type SoundEvent,
} from '../domain/sound'
import type { SoundPlayer, SoundRepository } from './ports'

export interface Sounds {
  /** Общий выключатель. Запоминается на этом устройстве. */
  readonly isOn: { value: boolean }
  /** `null` — выбор ещё не загружен. */
  readonly choices: { readonly value: SoundChoices | null }
  load(signal?: AbortSignal): Promise<void>
  /** `null` возвращает звук по умолчанию. */
  choose(event: SoundEvent, sound: Sound | null): Promise<void>
  /** Звук события. Пока выбор не загружен, играет звук по умолчанию. */
  play(event: SoundEvent): void
  /** Прослушать звук в настройках. */
  preview(sound: Sound): Promise<void>
  stop(): void
  clear(): void
}

interface SoundsState {
  readonly isOn: { value: boolean }
  readonly choices: { value: SoundChoices | null }
}

/** Состояние создаёт вызывающий: сценарию не важно, что за ним следит Vue. */
export function createSounds(
  repository: SoundRepository,
  player: SoundPlayer,
  { isOn, choices }: SoundsState,
): Sounds {
  /** Меняется при выходе: ответ на запрос прежнего пользователя нам больше не нужен. */
  let owner = Symbol()

  return {
    isOn,
    choices,
    async load(signal) {
      const asked = owner
      const loaded = await repository.read(signal)
      if (asked === owner && !signal?.aborted) choices.value = loaded
    },
    async choose(event, sound) {
      const asked = owner
      const saved = await repository.save(event, sound)
      // Берём только своё событие: соседнее могли изменить, пока шёл запрос.
      if (asked === owner) {
        choices.value = { ...(choices.value ?? saved), [event]: saved[event] }
      }
    },
    play(event) {
      if (isOn.value) void player.play(soundOf(choices.value ?? NO_CHOICES, event))
    },
    preview: (sound) => player.play(sound),
    stop: () => player.stop(),
    clear() {
      owner = Symbol()
      player.stop()
      choices.value = null
    },
  }
}
