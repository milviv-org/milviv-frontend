<script setup lang="ts">
import { ref } from 'vue'

import {
  AppButton,
  AppConfirm,
  AppDialog,
  AppDrawer,
  AppInput,
  AppSelect,
  toast,
  type ChoiceOption,
} from '@/shared/ui'

const LEVELS: readonly ChoiceOption[] = [
  { value: 'novice', label: 'Новичок' },
  { value: 'adept', label: 'Адепт' },
]

const isDialogOpen = ref(false)
const isDrawerOpen = ref(false)
const isConfirmOpen = ref(false)
const title = ref('')
const level = ref<string | null>(null)

function showDone() {
  toast.show({
    kind: 'success',
    title: 'Задача выполнена',
    text: 'Баланс: 125 баллов',
    action: { label: 'Вернуть', onSelect: () => toast.show({ kind: 'info', title: 'Вернули' }) },
  })
}

function showError() {
  toast.show({ kind: 'error', title: 'Нет связи с сервером' })
}
</script>

<template>
  <section class="mv-kit__section">
    <h2 class="mv-h2">Поверх страницы</h2>
    <div class="mv-kit__row">
      <AppButton @click="isDialogOpen = true">Окно</AppButton>
      <AppButton @click="isDrawerOpen = true">Панель</AppButton>
      <AppButton @click="isConfirmOpen = true">Подтверждение</AppButton>
      <AppButton @click="showDone">Уведомление</AppButton>
      <AppButton @click="showError">Ошибка</AppButton>
    </div>

    <AppDialog v-model:open="isDialogOpen" title="Новая награда">
      <AppInput v-model="title" label="Название" />
      <template #footer>
        <AppButton @click="isDialogOpen = false">Отмена</AppButton>
        <AppButton variant="primary" @click="isDialogOpen = false">Создать</AppButton>
      </template>
    </AppDialog>

    <AppDrawer v-model:open="isDrawerOpen" title="Новая задача">
      <AppInput v-model="title" label="Название" />
      <AppSelect v-model="level" label="Сложность" placeholder="Выберите" :options="LEVELS" />
      <template #footer>
        <AppButton @click="isDrawerOpen = false">Отмена</AppButton>
        <AppButton variant="primary" @click="isDrawerOpen = false">Создать</AppButton>
      </template>
    </AppDrawer>

    <AppConfirm
      v-model:open="isConfirmOpen"
      title="Удалить цель «Полумарафон»?"
      text="Вместе с ней удалятся 2 проекта. Баллы за выполненные задачи останутся."
      action="Удалить"
      @confirm="isConfirmOpen = false"
    />
  </section>
</template>
