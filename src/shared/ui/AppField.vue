<script setup lang="ts">
import { computed, useId } from 'vue'
import IconCircleAlert from '~icons/lucide/circle-alert'

/** Подпись, подсказка и ошибка вокруг поля. Внутренняя деталь AppInput, AppTextarea и AppSelect. */
const { hint, error } = defineProps<{
  label: string
  hint?: string
  /** Текст ошибки. Занимает место подсказки. */
  error?: string
  optional?: boolean
  /** Подпись слышит только скринридер: смысл поля понятен по месту, как у фильтра. */
  hideLabel?: boolean
  /** Сколько символов введено: «12 / 255». */
  counter?: string
}>()

const id = useId()
const messageId = `${id}-message`

/** Атрибуты, которые связывают поле с подписью и сообщением. */
const control = computed(() => ({
  id,
  // Ключа нет вовсе, чтобы форма могла отметить поле без своего текста ошибки.
  ...(error && { 'aria-invalid': true }),
  'aria-describedby': error || hint ? messageId : undefined,
}))
</script>

<template>
  <div class="mv-field">
    <div :class="hideLabel ? 'mv-sr-only' : 'mv-field__head'">
      <label class="mv-field__label" :for="id">
        {{ label }}
        <span v-if="optional" class="mv-field__optional">— необязательно</span>
      </label>
      <span v-if="counter" class="mv-field__counter" aria-hidden="true">{{ counter }}</span>
    </div>
    <div class="mv-control"><slot :control /></div>
    <p v-if="error" :id="messageId" class="mv-field__error">
      <IconCircleAlert />
      <span>{{ error }} <slot name="error-action" /></span>
    </p>
    <p v-else-if="hint" :id="messageId" class="mv-field__hint">{{ hint }}</p>
  </div>
</template>

<style>
.mv-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.mv-field__head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
}

.mv-field__counter {
  color: var(--color-text-muted);
  font: var(--font-small);
  font-variant-numeric: tabular-nums;
}

.mv-field__label {
  font: var(--font-label);
}

.mv-field__optional {
  color: var(--color-text-muted);
  font-weight: 450;
}

.mv-control {
  position: relative;
}

.mv-field__hint {
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-field__error {
  --mv-icon-size: 16px;

  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: var(--color-danger);
  font: var(--font-small);
}

.mv-field__error .mv-icon {
  margin-top: 2px;
}

/* Общий вид поля ввода, многострочного поля и кнопки списка. */
.mv-input {
  width: 100%;
  height: var(--control-md);
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font: var(--font-body);
  appearance: none;
  transition: border-color var(--duration-fast) var(--ease-standard);
}

.mv-input::placeholder {
  color: var(--color-text-muted);
  opacity: 1;
}

.mv-input:hover:enabled {
  border-color: var(--color-text-muted);
}

/* У поля кольцо видно и при клике мышью: так понятно, куда пойдёт ввод. */
.mv-input:focus,
.mv-input[aria-expanded='true'] {
  border-color: var(--color-focus-ring);
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 1px;
}

.mv-input[aria-invalid='true'] {
  border-color: var(--color-danger);
}

.mv-input[aria-invalid='true']:focus {
  outline-color: var(--color-danger);
}

.mv-input:disabled {
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
}

@media (width < 768px) {
  .mv-input {
    height: var(--touch-target);
    font-size: 16px; /* При меньшем размере iOS увеличивает страницу. */
  }
}
</style>
