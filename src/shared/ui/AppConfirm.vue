<script setup lang="ts">
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
} from 'reka-ui'
import IconTrash from '~icons/lucide/trash-2'

import AppButton from './AppButton.vue'

/** Вопрос перед необратимым действием. Если действие можно вернуть, хватит уведомления. */
const {
  loading,
  cancel = 'Отмена',
  tone = 'danger',
} = defineProps<{
  /** Вопрос с названием: «Удалить цель «Полумарафон»?» */
  title: string
  /** Последствия: что удалится, что останется. */
  text: string
  /** Тот же глагол, что в вопросе: «Удалить». */
  action: string
  /** Кнопка отказа. Своя нужна, когда «Отмена» звучит двусмысленно: «Оставить». */
  cancel?: string
  /** `danger` — данные пропадут, `neutral` — останутся, `success` — завершение, `accent` — приятное. */
  tone?: 'danger' | 'neutral' | 'success' | 'accent'
  loading?: boolean
}>()

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ confirm: [] }>()
defineSlots<{ icon?(): unknown }>()

function onOpenChange(next: boolean) {
  if (!loading) open.value = next
}
</script>

<template>
  <AlertDialogRoot :open @update:open="onOpenChange">
    <AlertDialogPortal>
      <AlertDialogOverlay class="mv-overlay" />
      <AlertDialogContent class="mv-modal mv-modal--sm">
        <header class="mv-modal__head mv-confirm__head">
          <span class="mv-confirm__icon" :data-tone="tone" aria-hidden="true"
            ><slot name="icon"><IconTrash /></slot
          ></span>
          <AlertDialogTitle class="mv-modal__title">{{ title }}</AlertDialogTitle>
        </header>
        <AlertDialogDescription class="mv-modal__body mv-muted">{{ text }}</AlertDialogDescription>
        <footer class="mv-modal__foot">
          <!-- Фокус при открытии попадает сюда, а не на опасную кнопку. -->
          <AlertDialogCancel as-child>
            <AppButton :disabled="loading">{{ cancel }}</AppButton>
          </AlertDialogCancel>
          <AppButton
            :variant="tone === 'danger' ? 'danger' : 'primary'"
            :loading
            @click="emit('confirm')"
          >
            {{ action }}
          </AppButton>
        </footer>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>

<style src="./dialog.css"></style>

<style>
.mv-confirm__head {
  flex-direction: column;
  gap: var(--space-2);
}

.mv-confirm__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

.mv-confirm__icon[data-tone='neutral'] {
  background: var(--color-surface-active);
  color: var(--color-text-muted);
}

.mv-confirm__icon[data-tone='accent'] {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.mv-confirm__icon[data-tone='success'] {
  background: var(--color-success-soft);
  color: var(--color-success);
}
</style>
