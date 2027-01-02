<script setup lang="ts">
import { ref, watch } from 'vue'
import IconPencil from '~icons/lucide/pencil'
import IconUndo from '~icons/lucide/undo-2'

import { AppButton, AppInput } from '@/shared/ui'

import type { Difficulty } from '@/shared/kernel/difficulty'
import { DIFFICULTY_NAMES } from '@/shared/text/difficulty-names'
import { defaultPoints } from '../../domain/difficulty'

const { difficulty } = defineProps<{ difficulty: Difficulty; error?: string }>()

/** `null` — баллы по сложности, `NaN` — своё значение стёрли или ввели не число. */
const model = defineModel<number | null>({ required: true })

const text = ref(String(model.value ?? ''))
watch(text, (value) => {
  if (model.value !== null) model.value = value.trim() ? Number(value) : Number.NaN
})

function customize() {
  model.value = defaultPoints(difficulty)
  text.value = String(model.value)
}
</script>

<template>
  <div class="mv-points-field">
    <AppInput
      v-if="model === null"
      label="Баллы за выполнение"
      :model-value="String(defaultPoints(difficulty))"
      :hint="`По сложности «${DIFFICULTY_NAMES[difficulty]}» — меняются вместе с ней.`"
      readonly
    />
    <AppInput
      v-else
      v-model="text"
      label="Баллы за выполнение"
      hint="От 1 до 1000. Сложность на это значение не влияет."
      inputmode="numeric"
      :error
    />
    <AppButton v-if="model === null" variant="ghost" size="sm" @click="customize">
      <IconPencil />Задать своё
    </AppButton>
    <AppButton v-else variant="ghost" size="sm" @click="model = null">
      <IconUndo />Вернуть {{ defaultPoints(difficulty) }} по сложности
    </AppButton>
  </div>
</template>

<style>
/* Кнопка стоит справа от поля, хотя подпись и подсказка занимают всю ширину. */
.mv-points-field {
  position: relative;
}

.mv-points-field .mv-input {
  width: 112px;
}

.mv-points-field > .mv-btn {
  position: absolute;
  top: 30px;
  left: 120px;
}

@media (width < 768px) {
  .mv-points-field > .mv-btn {
    top: 32px;
  }
}
</style>
