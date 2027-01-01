<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import {
  DrawerClose,
  DrawerContent,
  DrawerHandle,
  DrawerOverlay,
  DrawerPortal,
  DrawerRoot,
  DrawerTitle,
} from 'reka-ui'
import { shallowRef, watch } from 'vue'
import IconX from '~icons/lucide/x'

import AppIconButton from './AppIconButton.vue'

/** Панель для длинных форм и фильтров: справа на десктопе, снизу на телефоне и планшете. */
const { locked } = defineProps<{
  title: string
  /** Не даёт закрыть панель, пока данные сохраняются или введённое можно потерять. */
  locked?: boolean
}>()

const open = defineModel<boolean>('open', { required: true })

defineSlots<{
  default(): unknown
  footer?(): unknown
}>()

const isDesktop = useMediaQuery('(width >= 1024px)')

/** Reka UI возвращает фокус только на DrawerTrigger. У нас его нет, поэтому запоминаем сами. */
const opener = shallowRef<HTMLElement>()
watch(
  open,
  (isOpen) => {
    const focused = document.activeElement
    if (isOpen && focused instanceof HTMLElement) opener.value = focused
  },
  { immediate: true, flush: 'sync' },
)

function onOpenChange(next: boolean) {
  if (!locked) open.value = next
}
</script>

<template>
  <DrawerRoot :open :swipe-direction="isDesktop ? 'right' : 'down'" @update:open="onOpenChange">
    <DrawerPortal>
      <DrawerOverlay class="mv-overlay" />
      <DrawerContent class="mv-drawer" :final-focus="opener" :aria-describedby="undefined">
        <DrawerHandle v-if="!isDesktop" class="mv-drawer__handle" />
        <header class="mv-drawer__head">
          <DrawerTitle class="mv-modal__title">{{ title }}</DrawerTitle>
          <DrawerClose as-child>
            <AppIconButton label="Закрыть" :tooltip="false" :disabled="locked">
              <IconX />
            </AppIconButton>
          </DrawerClose>
        </header>
        <div class="mv-drawer__body"><slot /></div>
        <footer v-if="$slots.footer" class="mv-drawer__foot"><slot name="footer" /></footer>
      </DrawerContent>
    </DrawerPortal>
  </DrawerRoot>
</template>

<style src="./dialog.css"></style>

<style>
.mv-drawer {
  --mv-drawer-hidden: translateY(calc(100% * var(--mv-motion)));

  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: var(--z-modal);
  display: flex;
  flex-direction: column;
  max-height: 88%;
  padding-bottom: env(safe-area-inset-bottom);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  outline: none;
  background: var(--color-surface-raised);
  box-shadow: var(--shadow-3);
  transform: translateY(var(--drawer-swipe-movement-y, 0));
  transition: transform var(--duration-base) var(--ease-standard);
  animation: mv-drawer-in var(--duration-slow) var(--ease-enter);
}

.mv-drawer[data-state='closed'] {
  animation: mv-drawer-out var(--duration-base) var(--ease-exit) forwards;
}

/* Панель следует за пальцем без задержки. */
.mv-drawer[data-swiping] {
  transition: none;
}

.mv-drawer__handle {
  flex: none;
  width: 36px;
  height: 4px;
  margin: 8px auto 0;
  border-radius: var(--radius-full);
  background: var(--color-border-strong);
  opacity: 0.5;
}

.mv-drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5) 0;
}

.mv-drawer__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) var(--space-5);
  overflow-y: auto;
}

.mv-drawer__foot {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5) var(--space-5);
}

.mv-drawer__foot .mv-btn {
  flex: 1;
}

/* Без движения сдвиг равен нулю, и панель проявляется: opacity меняется от 0, а не от 1. */
@keyframes mv-drawer-in {
  from {
    opacity: var(--mv-motion);
    transform: var(--mv-drawer-hidden);
  }
}

@keyframes mv-drawer-out {
  to {
    opacity: var(--mv-motion);
    transform: var(--mv-drawer-hidden);
  }
}

@media (width >= 1024px) {
  .mv-drawer {
    --mv-drawer-hidden: translateX(calc(100% * var(--mv-motion)));

    top: 0;
    left: auto;
    width: 420px;
    max-height: none;
    border-radius: var(--radius-xl) 0 0 var(--radius-xl);
    transform: translateX(var(--drawer-swipe-movement-x, 0));
  }

  .mv-drawer__head {
    padding-top: var(--space-5);
  }
}
</style>
