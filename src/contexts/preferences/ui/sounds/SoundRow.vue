<script setup lang="ts">
import { computed } from 'vue'
import IconPlay from '~icons/lucide/play'
import IconReset from '~icons/lucide/rotate-ccw'
import IconStop from '~icons/lucide/square'

import { AppButton, AppIconButton, AppIconTile, AppSelect, type ChoiceOption } from '@/shared/ui'

import { DEFAULT_SOUNDS, SOUNDS, type Sound, type SoundEvent } from '../../domain/sound'
import { EVENT_LABELS, SOUND_NAMES } from '../sound-text'

const { event, sound } = defineProps<{
  event: SoundEvent
  /** Что звучит сейчас: выбранный звук или звук по умолчанию. */
  sound: Sound
  playing: boolean
  disabled: boolean
}>()
const emit = defineEmits<{
  /** `null` — вернуть звук по умолчанию. */
  choose: [sound: Sound | null]
  play: []
}>()

const defaultSound = DEFAULT_SOUNDS[event]
const isDefault = computed(() => sound === defaultSound)

const options: readonly ChoiceOption<Sound>[] = SOUNDS.map((value) => ({
  value,
  label: SOUND_NAMES[value],
}))

function onSelect(next: Sound | null) {
  if (next !== sound) emit('choose', next === defaultSound ? null : next)
}
</script>

<template>
  <li class="mv-sound-row">
    <div class="mv-sound-row__event" :data-disabled="disabled || undefined">
      <AppIconTile><component :is="EVENT_LABELS[event].icon" /></AppIconTile>
      <div>
        <h3>{{ EVENT_LABELS[event].title }}</h3>
        <p class="mv-small mv-muted">
          {{ isDefault ? 'Звук по умолчанию' : `По умолчанию: ${SOUND_NAMES[defaultSound]}` }}
        </p>
      </div>
    </div>
    <AppSelect
      :model-value="sound"
      class="mv-sound-row__select"
      :label="`Звук: ${EVENT_LABELS[event].title}`"
      :options
      :disabled
      hide-label
      @update:model-value="onSelect"
    />
    <AppIconButton
      variant="secondary"
      :label="`${playing ? 'Остановить' : 'Прослушать'} «${SOUND_NAMES[sound]}»`"
      :disabled
      @click="emit('play')"
    >
      <component :is="playing ? IconStop : IconPlay" />
    </AppIconButton>
    <AppButton
      class="mv-sound-row__reset"
      variant="ghost"
      size="sm"
      :disabled="disabled || isDefault"
      @click="emit('choose', null)"
    >
      <IconReset />По умолчанию
    </AppButton>
  </li>
</template>

<style>
.mv-sound-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px var(--space-2);
  padding: 14px var(--space-4);
  border-top: 1px solid var(--color-border);
}

.mv-sound-row__event {
  display: flex;
  grid-column: 1 / -1;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.mv-sound-row__event[data-disabled] {
  opacity: var(--opacity-disabled);
}

.mv-sound-row h3 {
  font: var(--font-body-strong);
}

.mv-sound-row__reset {
  grid-column: 1 / -1;
  justify-self: end;
}

/* Ширина карточки, а не окна: на узком десктопе место занимают два меню. */
@container (width >= 600px) {
  .mv-sound-row {
    grid-template-columns: minmax(0, 1fr) 208px auto auto;
    gap: var(--space-3);
    padding: 14px var(--space-5);
  }

  .mv-sound-row__event,
  .mv-sound-row__reset {
    grid-column: auto;
  }
}
</style>
