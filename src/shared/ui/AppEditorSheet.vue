<script setup lang="ts">
import { useId } from 'vue'
import IconRefresh from '~icons/lucide/refresh-cw'

import { errorText } from '../text/error-text'
import AppButton from './AppButton.vue'
import AppConfirm from './AppConfirm.vue'
import AppSheet from './AppSheet.vue'
import type { EditorForm } from './use-editor-form'

/** Оболочка формы объекта: кнопки, общая ошибка, вопрос про устаревшие данные. */
const props = defineProps<{
  title: string
  /** «Сохранить», «Создать задачу» */
  action: string
  /** Что изменили в другом месте: «Задачу «Читать»». Не нужен, если у объекта нет версии. */
  subject?: string
  form: EditorForm
}>()

defineSlots<{
  default(): unknown
  /** Редкое действие слева от кнопок: «Удалить план». */
  extra?(): unknown
}>()

// Форма создаётся один раз вместе с родителем и не подменяется.

const { open, submit, isSubmitting, formError, isOutdated, isReloading, discardChanges } =
  props.form
const formId = useId()
</script>

<template>
  <AppSheet v-model:open="open" :title :locked="isSubmitting">
    <form :id="formId" class="mv-form" novalidate @submit.prevent="submit">
      <slot />
      <p v-if="formError" class="mv-field__error" role="alert">{{ errorText(formError) }}</p>
    </form>
    <template #footer>
      <slot name="extra" />
      <AppButton :disabled="isSubmitting" @click="open = false">Отмена</AppButton>
      <AppButton variant="primary" type="submit" :form="formId" :loading="isSubmitting">
        {{ action }}
      </AppButton>
    </template>
  </AppSheet>
  <AppConfirm
    v-model:open="isOutdated"
    title="Данные изменились, пока вы редактировали"
    :text="`${subject} изменили в другом месте. Если обновить, ваши правки пропадут. Если остаться, их можно скопировать.`"
    action="Обновить и потерять правки"
    cancel="Остаться"
    :loading="isReloading"
    @confirm="discardChanges"
  >
    <template #icon><IconRefresh /></template>
  </AppConfirm>
</template>

<style>
.mv-form {
  display: contents;
}

/* Два коротких поля рядом, на телефоне — друг под другом. */
.mv-form-pair {
  display: grid;
  gap: var(--space-5) var(--space-3);
}

@media (width >= 768px) {
  .mv-form-pair {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
