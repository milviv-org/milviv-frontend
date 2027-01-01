<script setup lang="ts">
import AppButton from './AppButton.vue'
import AppTooltip from './AppTooltip.vue'

defineOptions({ inheritAttrs: false })

const { variant = 'ghost', tooltip = 'top' } = defineProps<{
  /** Имя для скринридера и текст подсказки: «Изменить». */
  label: string
  variant?: 'secondary' | 'ghost'
  size?: 'sm' | 'md'
  loading?: boolean
  /** Сторона подсказки или `false`, если значок понятен всем, как крестик. */
  tooltip?: 'top' | 'right' | 'bottom' | false
}>()
</script>

<template>
  <AppTooltip v-if="tooltip" :text="label" :side="tooltip">
    <AppButton v-bind="$attrs" :variant :size :loading :aria-label="label" square>
      <slot />
    </AppButton>
  </AppTooltip>
  <AppButton v-else v-bind="$attrs" :variant :size :loading :aria-label="label" square>
    <slot />
  </AppButton>
</template>
