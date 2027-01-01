<script setup lang="ts">
import { ref } from 'vue'

import { errorText } from '@/shared/text/error-text'
import { AppInput } from '@/shared/ui'
import { useSubmit } from '@/shared/vue/use-submit'

import AuthForm from './AuthForm.vue'
import { useSession } from './session-injection'

const session = useSession()

const name = ref('')
const email = ref('')
const password = ref('')

const account = () => ({ name: name.value, email: email.value, password: password.value })
const { submit, isSubmitting, error, errors, formError } = useSubmit(account, () =>
  session.signUp(account()),
)
</script>

<template>
  <AuthForm
    title="Создание аккаунта"
    submit-label="Создать аккаунт"
    :submitting="isSubmitting"
    :error="formError ? errorText(formError) : undefined"
    @submit="submit"
  >
    <AppInput v-model="name" label="Имя" autocomplete="name" :error="errors.name" />
    <AppInput
      v-model="email"
      label="Email"
      type="email"
      autocomplete="username"
      placeholder="name@example.ru"
      :error="errors.email"
    >
      <template v-if="error?.code === 'CONFLICT'" #error-action>
        <RouterLink :to="{ name: 'login', query: $route.query }">Войти</RouterLink>
      </template>
    </AppInput>
    <AppInput
      v-model="password"
      label="Пароль"
      type="password"
      autocomplete="new-password"
      hint="От 8 до 64 символов"
      :error="errors.password"
    />
    <template #footer>
      Уже есть аккаунт?
      <RouterLink :to="{ name: 'login', query: $route.query }">Войти</RouterLink>
    </template>
  </AuthForm>
</template>
