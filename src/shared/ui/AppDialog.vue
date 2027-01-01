<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import IconX from '~icons/lucide/x'

import AppIconButton from './AppIconButton.vue'

/** Короткая форма или вопрос. Для длинных форм удобнее AppDrawer. */
const { locked } = defineProps<{
  title: string
  /** Не даёт закрыть окно, пока данные сохраняются или введённое можно потерять. */
  locked?: boolean
}>()

const open = defineModel<boolean>('open', { required: true })

defineSlots<{
  default(): unknown
  footer?(): unknown
}>()

function onOpenChange(next: boolean) {
  if (!locked) open.value = next
}
</script>

<template>
  <DialogRoot :open @update:open="onOpenChange">
    <DialogPortal>
      <DialogOverlay class="mv-overlay" />
      <!-- Описания нет, поэтому явно убираем ссылку на него, которую ставит Reka UI. -->
      <DialogContent class="mv-modal" :aria-describedby="undefined">
        <header class="mv-modal__head">
          <DialogTitle class="mv-modal__title">{{ title }}</DialogTitle>
          <DialogClose as-child>
            <AppIconButton label="Закрыть" :tooltip="false" :disabled="locked">
              <IconX />
            </AppIconButton>
          </DialogClose>
        </header>
        <div class="mv-modal__body"><slot /></div>
        <footer v-if="$slots.footer" class="mv-modal__foot"><slot name="footer" /></footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style src="./dialog.css"></style>
