<script setup lang="ts">
import IconCircleAlert from '~icons/lucide/circle-alert'

import { AppButton } from '@/shared/ui'

/** Общий вид входа и регистрации: название, карточка с формой, ссылка под ней. */
defineProps<{
  title: string
  submitLabel: string
  submitting: boolean
  /** Ошибка всей формы. Ошибки полей показывают сами поля. */
  error?: string
}>()

const emit = defineEmits<{ submit: [event: SubmitEvent] }>()

defineSlots<{
  default(): unknown
  footer(): unknown
}>()
</script>

<template>
  <main class="mv-auth">
    <div class="mv-auth__brand">
      <span class="mv-wordmark">MILVIV</span>
      <p class="mv-small mv-muted">Цели, проекты и задачи — с баллами за каждое выполненное дело</p>
    </div>
    <!-- novalidate: правила и тексты ошибок свои, из domain. -->
    <form
      class="mv-auth__card"
      novalidate
      :aria-busy="submitting || undefined"
      @submit.prevent="emit('submit', $event as SubmitEvent)"
    >
      <h1 class="mv-auth__title">{{ title }}</h1>
      <p v-if="error" class="mv-auth__error" role="alert"><IconCircleAlert />{{ error }}</p>
      <slot />
      <AppButton type="submit" variant="primary" block :loading="submitting">
        {{ submitLabel }}
      </AppButton>
    </form>
    <p class="mv-auth__footer mv-small mv-muted"><slot name="footer" /></p>
  </main>
</template>

<style>
.mv-auth {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  max-width: 400px;
  min-height: 100dvh;
  margin: 0 auto;
  padding: 96px 0 var(--space-8);
}

.mv-auth__brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
  text-wrap: balance;
}

.mv-auth__brand .mv-wordmark {
  font-size: 24px;
  line-height: 32px;
}

.mv-auth__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-6) var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-1);
}

.mv-auth__card .mv-btn {
  margin-top: var(--space-1);
}

.mv-auth__title {
  font: var(--font-h1);
  letter-spacing: -0.015em;
}

.mv-auth__error {
  --mv-icon-size: 16px;

  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font: var(--font-small);
}

.mv-auth__error .mv-icon {
  margin-top: 2px;
}

.mv-auth__footer {
  text-align: center;
}

@media (width < 768px) {
  .mv-auth {
    padding-right: var(--space-4);
    padding-left: var(--space-4);
  }
}

@media (width >= 768px) {
  .mv-auth {
    justify-content: center;
    padding-top: var(--space-8);
  }

  .mv-auth__card {
    padding: var(--space-8);
  }

  .mv-auth__title {
    font: var(--font-h2);
    letter-spacing: -0.01em;
  }
}
</style>
