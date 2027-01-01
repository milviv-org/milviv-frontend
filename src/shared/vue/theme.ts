import { useColorMode } from '@vueuse/core'

/** Выбор пользователя. `auto` — как в системе. */
export type Theme = 'auto' | 'light' | 'dark'

/** Тема всего приложения. Ставит `data-theme` на `<html>` и помнит выбор на этом устройстве. */
export function useTheme() {
  return useColorMode<'light' | 'dark'>({
    attribute: 'data-theme',
    storageKey: 'milviv:theme',
    emitAuto: true,
  })
}
