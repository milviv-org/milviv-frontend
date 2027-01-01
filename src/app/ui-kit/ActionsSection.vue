<script setup lang="ts">
import IconEllipsis from '~icons/lucide/ellipsis'
import IconPencil from '~icons/lucide/pencil'
import IconPlus from '~icons/lucide/plus'
import IconTrash from '~icons/lucide/trash-2'

import { AppButton, AppIconButton, AppMenu, AppMenuItem, toast } from '@/shared/ui'

const VARIANTS = ['primary', 'secondary', 'ghost', 'danger'] as const

function report(title: string) {
  toast.show({ kind: 'info', title })
}
</script>

<template>
  <section class="mv-kit__section">
    <h2 class="mv-h2">Действия</h2>
    <div class="mv-kit__row">
      <AppButton v-for="variant in VARIANTS" :key="variant" :variant>{{ variant }}</AppButton>
    </div>
    <div class="mv-kit__row">
      <AppButton variant="primary"><IconPlus />Создать задачу</AppButton>
      <AppButton variant="primary" loading><IconPlus />Создать задачу</AppButton>
      <AppButton variant="primary" disabled>Недоступно</AppButton>
      <AppButton size="sm"><IconPlus />Маленькая</AppButton>
      <AppIconButton label="Изменить"><IconPencil /></AppIconButton>
      <AppMenu>
        <template #trigger>
          <AppIconButton label="Действия"><IconEllipsis /></AppIconButton>
        </template>
        <AppMenuItem @select="report('Выбрано «Изменить»')">
          <template #icon><IconPencil /></template>
          Изменить
        </AppMenuItem>
        <AppMenuItem disabled>Недоступно</AppMenuItem>
        <AppMenuItem danger @select="report('Выбрано «Удалить»')">
          <template #icon><IconTrash /></template>
          Удалить
        </AppMenuItem>
      </AppMenu>
    </div>
  </section>
</template>
