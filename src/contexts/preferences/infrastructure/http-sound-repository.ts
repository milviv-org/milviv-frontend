import type { HttpClient } from '@/shared/http/http-client'

import type { SoundRepository } from '../application/ports'
import { NO_CHOICES, SOUNDS, type SoundChoices, type SoundEvent } from '../domain/sound'

const PATH = '/settings/sounds'

interface SoundsDto {
  items: { event: SoundEvent; sound: string | null }[]
}

export function createHttpSoundRepository(http: HttpClient): SoundRepository {
  return {
    async read(signal) {
      return toChoices(await http.request<SoundsDto>('GET', PATH, { signal }))
    },
    async save(event, sound) {
      const url = `${PATH}/${event}`
      return toChoices(
        sound
          ? await http.request<SoundsDto>('PUT', url, { body: { sound } })
          : await http.request<SoundsDto>('DELETE', url),
      )
    },
  }
}

/** Сервер не знает нашего каталога: незнакомый ключ заменяем звуком по умолчанию. */
function toChoices({ items }: SoundsDto): SoundChoices {
  const entries = items.map(({ event, sound }) => [
    event,
    SOUNDS.find((known) => known === sound) ?? null,
  ])
  return { ...NO_CHOICES, ...Object.fromEntries(entries) }
}
