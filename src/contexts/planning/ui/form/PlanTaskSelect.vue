<script setup lang="ts">
import { computed } from 'vue'

import { DIFFICULTY_NAMES } from '@/shared/text/difficulty-names'
import { formatDeadline } from '@/shared/text/dates'
import { countOf } from '@/shared/text/number'
import { AppSelect } from '@/shared/ui'
import { useLoad } from '@/shared/vue/use-load'

import type { TaskOption } from '../../application/ports'
import { usePlanning } from '../planning-injection'

defineProps<{ error?: string }>()
const model = defineModel<string | null>({ required: true })

const { tasks } = usePlanning()
/** Задача, с которой форму открыли. */
const linkedId = model.value

const { data, error: loadError } = useLoad(
  () => null,
  async (_params, signal): Promise<readonly TaskOption[]> => {
    const active = await tasks.active(signal)
    if (!linkedId || active.some(({ id }) => id === linkedId)) return active
    // Задачу уже закрыли, но у плана она остаётся.
    return [await tasks.get(linkedId, signal), ...active]
  },
)

const options = computed(() =>
  (data.value ?? []).map(({ id, title }) => ({ value: id, label: title })),
)

const hint = computed(() => {
  const task = data.value?.find(({ id }) => id === model.value)
  if (!task) return 'Только активные задачи. План можно оставить без задачи.'
  const { difficulty, points, deadline } = task
  return [
    DIFFICULTY_NAMES[difficulty],
    countOf(points, ['балл', 'балла', 'баллов']),
    deadline && formatDeadline(deadline),
  ]
    .filter(Boolean)
    .join(' · ')
})
</script>

<template>
  <AppSelect
    v-model="model"
    label="Связанная задача"
    placeholder="Без задачи"
    optional
    :options
    :hint
    :error="error ?? (loadError ? 'Список не загрузился' : undefined)"
  />
</template>
