<script setup lang="ts">
import IconLogOut from '~icons/lucide/log-out'
import IconMail from '~icons/lucide/mail'
import IconUser from '~icons/lucide/user'

import { useSession } from '@/contexts/identity'
import { AppButton, AppIconTile, AppSubpage } from '@/shared/ui'

import { useSignOut } from '../../shell/use-sign-out'

const session = useSession()
const { signOut, isSigningOut } = useSignOut()
</script>

<template>
  <AppSubpage title="Аккаунт">
    <dl v-if="session.user.value" class="mv-account">
      <div>
        <AppIconTile><IconUser /></AppIconTile>
        <dt>Имя</dt>
        <dd>{{ session.user.value.name }}</dd>
      </div>
      <div>
        <AppIconTile><IconMail /></AppIconTile>
        <dt>Email</dt>
        <dd>{{ session.user.value.email }}</dd>
      </div>
    </dl>
    <p class="mv-small mv-muted">Имя и email здесь только для просмотра — изменить их нельзя.</p>
    <div class="mv-account__exit">
      <AppButton :loading="isSigningOut" @click="signOut"><IconLogOut />Выйти</AppButton>
      <p class="mv-small mv-muted">
        Вы выйдете на этом устройстве. Задачи, награды и настройки останутся в аккаунте.
      </p>
    </div>
  </AppSubpage>
</template>

<style>
.mv-account {
  max-width: 560px;
  margin: 0;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-account > div {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  column-gap: var(--space-3);
  padding: 14px var(--space-5);
}

.mv-account > div + div {
  border-top: 1px solid var(--color-border);
}

.mv-account .mv-icon-tile {
  grid-row: 1 / 3;
}

.mv-account dt {
  color: var(--color-text-muted);
  font: var(--font-small);
}

.mv-account dd {
  margin: 0;
  font: var(--font-body-strong);
  overflow-wrap: anywhere;
}

.mv-account__exit {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}
</style>
