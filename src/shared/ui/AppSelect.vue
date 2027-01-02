<script setup lang="ts" generic="Value extends string">
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'reka-ui'
import { computed } from 'vue'
import IconCheck from '~icons/lucide/check'
import IconChevronDown from '~icons/lucide/chevron-down'

import AppClearButton from './AppClearButton.vue'
import AppField from './AppField.vue'
import { findValue, type ChoiceOption } from './choice-option'

const { options, placeholder } = defineProps<{
  options: readonly ChoiceOption<Value>[]
  label: string
  placeholder?: string
  hint?: string
  error?: string
  /** Выбранное можно очистить крестиком. */
  optional?: boolean
  hideLabel?: boolean
  disabled?: boolean
}>()

const model = defineModel<Value | null>({ required: true })

/** Значение есть, а названия ещё нет: список грузится. «Не выбрано» здесь было бы неправдой. */
const emptyText = computed(() => {
  const isUnknown = model.value !== null && !options.some(({ value }) => value === model.value)
  return isUnknown ? '…' : placeholder
})

function onSelect(value: unknown) {
  model.value = findValue(options, value) ?? null
}
</script>

<template>
  <AppField v-slot="{ control }" :label :hint :error :hide-label :optional="optional && !hideLabel">
    <SelectRoot :model-value="model" :disabled @update:model-value="onSelect">
      <SelectTrigger
        class="mv-input mv-select"
        :data-clearable="(optional && model !== null) || undefined"
        v-bind="control"
      >
        <SelectValue class="mv-select__value" :placeholder="emptyText" />
        <IconChevronDown />
      </SelectTrigger>
      <SelectPortal>
        <SelectContent
          class="mv-menu mv-select__list"
          position="popper"
          :side-offset="4"
          :collision-padding="8"
        >
          <SelectViewport>
            <SelectItem
              v-for="option in options"
              :key="option.value"
              class="mv-menu__item"
              :value="option.value"
              :disabled="option.disabled"
            >
              <SelectItemText class="mv-menu__text">{{ option.label }}</SelectItemText>
              <SelectItemIndicator class="mv-select__mark"><IconCheck /></SelectItemIndicator>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
    <AppClearButton v-if="optional && model !== null" :label @click="model = null" />
  </AppField>
</template>

<style src="./menu.css"></style>

<style>
.mv-select {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  text-align: left;
  cursor: pointer;
}

.mv-select[data-placeholder],
.mv-select .mv-icon {
  color: var(--color-text-muted);
}

.mv-select[data-clearable] {
  padding-right: 10px;
}

.mv-select[data-clearable] .mv-select__value {
  padding-right: 28px;
}

.mv-select + .mv-control__clear {
  right: 32px;
}

.mv-select__value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mv-select__list {
  width: var(--reka-select-trigger-width);
  max-height: min(320px, var(--reka-select-content-available-height));
}

.mv-select__mark {
  --mv-icon-size: 16px;

  display: flex;
}

.mv-select__mark .mv-icon {
  color: var(--color-accent);
}
</style>
