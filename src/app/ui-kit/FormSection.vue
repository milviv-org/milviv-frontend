<script setup lang="ts">
import { ref } from 'vue'

import {
  AppCheckbox,
  AppDatePicker,
  AppInput,
  AppSearch,
  AppSelect,
  AppSwitch,
  AppTextarea,
  type ChoiceOption,
} from '@/shared/ui'

const REPEATS: readonly ChoiceOption<'none' | 'daily' | 'weekly'>[] = [
  { value: 'none', label: 'Не повторять' },
  { value: 'daily', label: 'Каждый день' },
  { value: 'weekly', label: 'Каждую неделю' },
]

const query = ref<string | null>(null)
const date = ref<string | null>(null)
const title = ref('')
const email = ref('ivan@')
const note = ref('')
const repeat = ref<'none' | 'daily' | 'weekly' | null>(null)
const agreed = ref(true)
const reminded = ref(false)
const sound = ref(true)
</script>

<template>
  <section class="mv-kit__section">
    <h2 class="mv-h2">Форма</h2>
    <div class="mv-kit__form">
      <AppInput v-model="title" label="Название" placeholder="Например, прочитать главу" />
      <AppInput v-model="email" label="Почта" type="email" error="Введите почту полностью" />
      <AppSelect
        v-model="repeat"
        label="Повтор"
        placeholder="Выберите"
        hint="Можно изменить позже"
        :options="REPEATS"
      />
      <AppInput v-model="title" label="Недоступно" disabled />
      <AppDatePicker v-model="date" label="Дата" placeholder="Не задана" optional />
      <AppSearch v-model="query" label="Поиск" placeholder="Найти" />
      <AppTextarea v-model="note" label="Заметка" optional />
      <AppSelect v-model="repeat" label="С ошибкой" error="Выберите повтор" :options="REPEATS" />
    </div>
    <div class="mv-kit__row">
      <AppCheckbox v-model="agreed" label="Показывать выполненные" />
      <AppCheckbox v-model="reminded" label="Напоминать утром" description="в 08:00" />
      <AppCheckbox v-model="agreed" label="Недоступно" disabled />
      <AppSwitch v-model="sound" label="Звук поощрений" />
      <AppSwitch v-model="sound" label="Недоступно" disabled />
    </div>
  </section>
</template>
