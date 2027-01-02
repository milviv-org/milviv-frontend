<script setup lang="ts" generic="Item">
import { watch } from 'vue'

import AppLoadError from './AppLoadError.vue'
import AppPager from './AppPager.vue'

/** Список с сервера во всех состояниях: первая загрузка, ошибка, пусто, данные, смена страницы. */
const { data } = defineProps<{
  /** Пока грузится новая страница, здесь прежняя. */
  data: { readonly items: readonly Item[]; readonly hasNext: boolean } | undefined
  error: unknown
  loading: boolean
}>()

const page = defineModel<number>('page', { required: true })
const emit = defineEmits<{ retry: [] }>()

defineSlots<{
  default(props: { items: readonly Item[] }): unknown
  skeleton(): unknown
  empty(): unknown
}>()

// Удалили последний элемент на странице — показываем предыдущую.
watch(
  () => data,
  (loaded) => {
    if (loaded?.items.length === 0 && page.value > 1) page.value--
  },
)
</script>

<template>
  <div class="mv-paged-list" :aria-busy="loading && data !== undefined">
    <AppLoadError v-if="error" :error @retry="emit('retry')" />
    <slot v-else-if="!data" name="skeleton" />
    <template v-else>
      <slot v-if="data.items.length > 0" :items="data.items" />
      <slot v-else name="empty" />
      <AppPager v-model="page" :has-next="data.hasNext" />
    </template>
  </div>
</template>

<style>
.mv-paged-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* Прежний список ждёт новый. Задержка — чтобы быстрый ответ не мигал. */
.mv-paged-list[aria-busy='true'] {
  opacity: 0.6;
  transition: opacity var(--duration-base) var(--ease-standard) 200ms;
}
</style>
