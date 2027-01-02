<script setup lang="ts">
import { computed, watch } from 'vue'
import IconSound from '~icons/lucide/volume-2'
import IconSoundOff from '~icons/lucide/volume-x'

import { errorText } from '@/shared/text/error-text'
import { AppLoadError, AppSkeleton, AppSubpage, toast } from '@/shared/ui'
import { useLoad } from '@/shared/vue/use-load'

import { SOUND_EVENTS, soundOf, type Sound, type SoundEvent } from '../../domain/sound'
import { usePreferences } from '../preferences-injection'
import SettingSwitch from '../SettingSwitch.vue'
import SoundRow from './SoundRow.vue'
import { useSoundPreview } from './use-sound-preview'

const { sounds } = usePreferences()
const { playing, toggle, stop } = useSoundPreview(sounds)
const { error, reload } = useLoad(
  () => null,
  (_params, signal) => sounds.load(signal),
)

const isOn = computed({
  get: () => sounds.isOn.value,
  set: (next) => {
    sounds.isOn.value = next
  },
})
watch(isOn, stop)

async function choose(event: SoundEvent, sound: Sound | null) {
  stop()
  try {
    await sounds.choose(event, sound)
  } catch (cause) {
    toast.show({ kind: 'error', title: 'Не удалось сохранить звук', text: errorText(cause) })
  }
}
</script>

<template>
  <AppSubpage title="Звуки" hint="Короткие сигналы на события задач.">
    <section class="mv-sounds" aria-label="Звуки событий">
      <SettingSwitch
        v-model="isOn"
        title="Звуки"
        :hint="
          isOn
            ? 'Звучат события ниже. Громкость — системная.'
            : 'Все звуки выключены. Ваш выбор сохранится и вернётся при включении.'
        "
      >
        <template #icon><component :is="isOn ? IconSound : IconSoundOff" /></template>
      </SettingSwitch>
      <ul v-if="sounds.choices.value && !error">
        <SoundRow
          v-for="event in SOUND_EVENTS"
          :key="event"
          :event
          :sound="soundOf(sounds.choices.value, event)"
          :playing="playing === event"
          :disabled="!isOn"
          @choose="choose(event, $event)"
          @play="toggle(event, soundOf(sounds.choices.value, event))"
        />
      </ul>
    </section>
    <AppLoadError v-if="error" :error @retry="reload" />
    <AppSkeleton v-else-if="!sounds.choices.value" height="340px" />
    <p class="mv-small mv-muted">
      Выбранные звуки сохраняются сразу и действуют на всех устройствах. Выключатель — только на
      этом. Звуки играют, пока MILVIV открыт в браузере.
    </p>
  </AppSubpage>
</template>

<style>
.mv-sounds {
  container-type: inline-size;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-sounds > ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
