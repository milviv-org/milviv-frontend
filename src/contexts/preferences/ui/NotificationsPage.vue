<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { computed } from 'vue'
import IconBell from '~icons/lucide/bell'
import IconBellOff from '~icons/lucide/bell-off'
import IconAlert from '~icons/lucide/circle-alert'
import IconCheck from '~icons/lucide/circle-check'
import IconInfo from '~icons/lucide/info'
import IconRefresh from '~icons/lucide/refresh-cw'

import { AppButton, AppSpinner, AppSubpage } from '@/shared/ui'

import type { RemindersStatus } from '../application/reminders'
import { usePreferences } from './preferences-injection'
import SettingSwitch from './SettingSwitch.vue'

const HINTS: Readonly<Record<RemindersStatus, string>> = {
  off: 'При включении браузер спросит разрешение показывать уведомления.',
  asking: 'Подтвердите в окне браузера: «Разрешить».',
  on: 'Напоминания о задачах будут приходить уведомлениями браузера.',
  denied: 'Браузер блокирует уведомления для MILVIV — включить их отсюда нельзя.',
  unsupported: 'Этот браузер не умеет показывать уведомления. Попробуйте другой.',
}

const { reminders } = usePreferences()
const status = computed(() => reminders.status())
const isBlocked = computed(() => status.value === 'denied' || status.value === 'unsupported')

const isOn = computed({
  get: () => status.value === 'on' || status.value === 'asking',
  set: (next) => (next ? void reminders.enable() : reminders.disable()),
})

// Разрешение меняют в настройках браузера, а потом возвращаются на страницу.
reminders.check()
useEventListener(window, 'focus', () => reminders.check())
</script>

<template>
  <AppSubpage title="Уведомления" hint="Напоминания о задачах в уведомлениях браузера.">
    <section class="mv-notify" aria-label="Напоминания о задачах">
      <SettingSwitch
        v-model="isOn"
        title="Напоминания о задачах"
        :hint="HINTS[status]"
        :disabled="isBlocked || status === 'asking'"
      >
        <template #icon><component :is="isBlocked ? IconBellOff : IconBell" /></template>
      </SettingSwitch>
      <div v-if="status === 'asking'" class="mv-notify__note" role="status">
        <AppSpinner size="sm" />
        <p>
          Браузер показал запрос рядом с адресной строкой. Пока вы не ответите, напоминания не
          включатся.
        </p>
      </div>
      <div v-else-if="status === 'on'" class="mv-notify__note mv-notify__note--success">
        <IconCheck />
        <p>
          Разрешение получено. Звук напоминания можно выбрать в разделе
          <RouterLink :to="{ name: 'settings-sounds' }">«Звуки»</RouterLink>.
        </p>
      </div>
      <div
        v-else-if="status === 'denied'"
        class="mv-notify__note mv-notify__note--warning"
        role="alert"
      >
        <IconAlert />
        <div>
          <strong>Уведомления запрещены в браузере.</strong> Чтобы разрешить:
          <ol>
            <li>Нажмите на значок слева от адреса сайта (замок или ползунки).</li>
            <li>В пункте «Уведомления» выберите «Разрешить».</li>
            <li>Вернитесь сюда и нажмите «Проверить снова».</li>
          </ol>
          <AppButton size="sm" @click="reminders.check()"><IconRefresh />Проверить снова</AppButton>
        </div>
      </div>
    </section>
    <div class="mv-notify__help mv-small mv-muted">
      <IconInfo />
      <p>
        Напоминания приходят, только пока MILVIV открыт в браузере: вкладку можно свернуть или
        переключиться на другую. В уведомлении видно название задачи.
      </p>
    </div>
  </AppSubpage>
</template>

<style>
.mv-notify {
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.mv-notify__note,
.mv-notify__help {
  --mv-icon-size: 16px;

  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.mv-notify__note {
  margin: 0 var(--space-4);
  padding: var(--space-3) 14px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  font: var(--font-small);
}

/* Нижнее поле — у рамки, а не у карточки: без пояснения карточка заканчивается выключателем. */
.mv-notify:has(.mv-notify__note) {
  padding-bottom: var(--space-4);
}

.mv-notify__note > .mv-icon,
.mv-notify__help > .mv-icon {
  margin-top: 2px;
}

.mv-notify__note--success > .mv-icon {
  color: var(--color-success);
}

.mv-notify__note--warning > .mv-icon {
  color: var(--color-warning);
}

.mv-notify__note ol {
  margin: var(--space-1) 0 10px;
  padding-left: 20px;
}
</style>
