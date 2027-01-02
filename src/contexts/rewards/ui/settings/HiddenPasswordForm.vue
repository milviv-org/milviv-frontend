<script setup lang="ts">
import { reactive, useId } from 'vue'

import { AppButton, AppInput, AppPasswordInput, AppSheet, toast } from '@/shared/ui'
import { useSubmit } from '@/shared/vue/use-submit'

import { HIDDEN_PASSWORD_MAX } from '../../domain/hidden-password'
import { passwordErrorText } from '../password-error'
import { useRewards } from '../rewards-injection'

const { isPasswordSet } = defineProps<{ isPasswordSet: boolean }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ saved: [] }>()

const { hidden } = useRewards()
const formId = useId()
const change = reactive({ newPassword: '', accountPassword: '' })
const { submit, isSubmitting, errors, formError } = useSubmit(
  () => ({ ...change }),
  async () => {
    await hidden.changePassword(change)
    open.value = false
    emit('saved')
    toast.show({
      kind: 'success',
      title: isPasswordSet ? 'Пароль скрытых наград изменён' : 'Пароль скрытых наград задан',
    })
  },
)
</script>

<template>
  <AppSheet
    v-model:open="open"
    :title="isPasswordSet ? 'Сменить пароль скрытых наград' : 'Задать пароль скрытых наград'"
    :locked="isSubmitting"
  >
    <form :id="formId" class="mv-form" novalidate @submit.prevent="submit">
      <AppPasswordInput
        v-model="change.newPassword"
        label="Новый пароль скрытых наград"
        autocomplete="new-password"
        hint="От 4 символов: латинские буквы, цифры и знаки. Лучше не такой, как у аккаунта."
        :max-length="HIDDEN_PASSWORD_MAX"
        :error="errors.newPassword"
      />
      <AppInput
        v-model="change.accountPassword"
        label="Пароль аккаунта"
        type="password"
        autocomplete="current-password"
        hint="Тот, с которым вы входите в MILVIV. Так мы убеждаемся, что это вы."
        :error="errors.accountPassword"
      />
      <p v-if="formError" class="mv-field__error" role="alert">
        {{ passwordErrorText(formError) }}
      </p>
    </form>
    <template #footer>
      <AppButton :disabled="isSubmitting" @click="open = false">Отмена</AppButton>
      <AppButton variant="primary" type="submit" :form="formId" :loading="isSubmitting">
        {{ isPasswordSet ? 'Сменить пароль' : 'Задать пароль' }}
      </AppButton>
    </template>
  </AppSheet>
</template>
