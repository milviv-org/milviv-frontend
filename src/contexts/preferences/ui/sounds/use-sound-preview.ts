import { onScopeDispose, readonly, ref } from 'vue'

import type { Sounds } from '../../application/sounds'
import type { Sound, SoundEvent } from '../../domain/sound'

/** Прослушивание: какая строка сейчас звучит. Повторное нажатие останавливает звук. */
export function useSoundPreview(sounds: Pick<Sounds, 'preview' | 'stop'>) {
  const playing = ref<SoundEvent | null>(null)
  let lastId = 0

  function stop() {
    lastId++
    playing.value = null
    sounds.stop()
  }

  async function toggle(event: SoundEvent, sound: Sound): Promise<void> {
    const isSame = playing.value === event
    stop()
    if (isSame) return

    const id = lastId
    playing.value = event
    try {
      await sounds.preview(sound)
    } finally {
      // Пока звук играл, могли включить другой.
      if (id === lastId) playing.value = null
    }
  }

  onScopeDispose(stop)

  return { playing: readonly(playing), toggle, stop }
}
