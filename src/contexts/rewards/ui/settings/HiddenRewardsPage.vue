<script setup lang="ts">
import { ref } from 'vue'
import IconInfo from '~icons/lucide/info'
import IconKey from '~icons/lucide/key-round'
import IconLock from '~icons/lucide/lock'
import IconShield from '~icons/lucide/shield-check'

import {
  AppBadge,
  AppButton,
  AppIconTile,
  AppLoadError,
  AppSkeleton,
  AppSubpage,
} from '@/shared/ui'
import { useLoad } from '@/shared/vue/use-load'

import { useRewards } from '../rewards-injection'
import HiddenPasswordForm from './HiddenPasswordForm.vue'

const { hidden } = useRewards()
const {
  data: isPasswordSet,
  error,
  reload,
} = useLoad(
  () => null,
  (_params, signal) => hidden.isPasswordSet(signal),
)

/** Новый номер — новая форма: введённые пароли не остаются. */
const formId = ref(0)
const isFormOpen = ref(false)

function openForm() {
  formId.value++
  isFormOpen.value = true
}
</script>

<template>
  <AppSubpage title="Скрытые награды" hint="Пароль, который защищает их от чужих глаз.">
    <AppLoadError v-if="error" :error @retry="reload" />
    <AppSkeleton v-else-if="isPasswordSet === undefined" height="140px" />
    <template v-else>
      <section class="mv-hidden-password" aria-labelledby="hidden-password-title">
        <AppIconTile><component :is="isPasswordSet ? IconShield : IconLock" /></AppIconTile>
        <div>
          <h3 id="hidden-password-title">
            {{ isPasswordSet ? 'Пароль задан' : 'Пароль не задан' }}
          </h3>
          <AppBadge v-if="isPasswordSet" tone="success">Защищено</AppBadge>
          <p class="mv-small mv-muted">
            {{
              isPasswordSet
                ? 'Его спрашивают, когда вы открываете скрытые награды.'
                : 'Без пароля скрытые награды недоступны: их нельзя ни создать, ни открыть.'
            }}
          </p>
          <AppButton variant="primary" @click="openForm">
            <IconKey />{{ isPasswordSet ? 'Сменить пароль' : 'Задать пароль' }}
          </AppButton>
        </div>
      </section>
      <div class="mv-hidden-password__help mv-small mv-muted">
        <IconInfo />
        <p>
          <strong>Забыли пароль скрытых наград?</strong> Задайте новый здесь — старый не нужен.
          Любое изменение подтверждается паролем аккаунта. Сами награды при этом не меняются.
        </p>
      </div>
    </template>
  </AppSubpage>
  <HiddenPasswordForm
    v-if="formId"
    :key="formId"
    v-model:open="isFormOpen"
    :is-password-set="isPasswordSet ?? false"
    @saved="reload"
  />
</template>

<style>
.mv-hidden-password {
  display: flex;
  gap: 14px;
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-hidden-password > div {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-2);
  align-items: center;
}

.mv-hidden-password h3 {
  font: var(--font-body-strong);
}

.mv-hidden-password p {
  width: 100%;
}

.mv-hidden-password .mv-btn {
  margin-top: 10px;
}

.mv-hidden-password__help {
  --mv-icon-size: 16px;

  display: flex;
  gap: 10px;
}

.mv-hidden-password__help .mv-icon {
  flex: none;
  margin-top: 2px;
}

.mv-hidden-password__help strong {
  color: var(--color-text);
}
</style>
