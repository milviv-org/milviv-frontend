<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'

import { isAppError } from '@/shared/kernel/app-error'
import { AppInput } from '@/shared/ui'
import { useSubmit } from '@/shared/vue/use-submit'

import AuthForm from './AuthForm.vue'
import { useSession } from './session-injection'
import { signInErrorText } from './sign-in-error'

const session = useSession()

const email = ref('')
const password = ref('')
const passwordInput = useTemplateRef('passwordInput')

const credentials = () => ({ email: email.value, password: password.value })
const { submit, isSubmitting, errors, formError } = useSubmit(credentials, async () => {
  try {
    await session.signIn(credentials())
  } catch (error) {
    if (isAppError(error, 'UNAUTHORIZED')) retypePassword()
    throw error
  }
})

const isRejected = computed(() => isAppError(formError.value, 'UNAUTHORIZED') || undefined)

function retypePassword() {
  password.value = ''
  passwordInput.value?.focus()
}
</script>

<template>
  <AuthForm
    title="Вход"
    submit-label="Войти"
    :submitting="isSubmitting"
    :error="formError ? signInErrorText(formError) : undefined"
    @submit="submit"
  >
    <AppInput
      v-model="email"
      label="Email"
      type="email"
      autocomplete="username"
      placeholder="name@example.ru"
      :error="errors.email"
      :aria-invalid="isRejected"
    />
    <AppInput
      ref="passwordInput"
      v-model="password"
      label="Пароль"
      type="password"
      autocomplete="current-password"
      :error="errors.password"
      :aria-invalid="isRejected"
    />
    <template #footer>
      Нет аккаунта?
      <RouterLink :to="{ name: 'register', query: $route.query }">Создать аккаунт</RouterLink>
    </template>
  </AuthForm>
</template>
