<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import IconLockOpen from '~icons/lucide/lock-open'

import { AppButton, AppInput, AppSheet } from '@/shared/ui'
import { useSubmit } from '@/shared/vue/use-submit'

import { passwordErrorText } from './password-error'
import { useRewards } from './rewards-injection'

const open = defineModel<boolean>('open', { required: true })

const { hidden } = useRewards()
const formId = useId()
const password = ref('')

const { submit, isSubmitting, errors, formError } = useSubmit(
  () => ({ password: password.value }),
  async () => {
    await hidden.open(password.value)
    open.value = false
  },
)

watch(open, () => {
  password.value = ''
})
</script>

<template>
  <AppSheet v-model:open="open" title="Открыть скрытые награды" :locked="isSubmitting">
    <form :id="formId" class="mv-form" novalidate @submit.prevent="submit">
      <!-- off: браузер не должен запомнить этот пароль и подставить его тому, от кого прячут. -->
      <AppInput
        v-model="password"
        label="Пароль скрытых наград"
        type="password"
        autocomplete="off"
        hint="Закроются сами: через 5 минут без действий, при уходе со страницы или сворачивании вкладки."
        :error="errors.password"
      />
      <p v-if="formError" class="mv-field__error" role="alert">
        {{ passwordErrorText(formError) }}
      </p>
      <RouterLink class="mv-small" :to="{ name: 'hidden-rewards' }">
        Забыли пароль? Задайте новый в Настройках
      </RouterLink>
    </form>
    <template #footer>
      <AppButton :disabled="isSubmitting" @click="open = false">Отмена</AppButton>
      <AppButton variant="primary" type="submit" :form="formId" :loading="isSubmitting">
        <IconLockOpen />Открыть
      </AppButton>
    </template>
  </AppSheet>
</template>
