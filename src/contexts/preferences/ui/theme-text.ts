import type { Theme } from '@/shared/vue/theme'

const NAMES: Readonly<Record<Theme, string>> = {
  light: 'Светлая',
  dark: 'Тёмная',
  auto: 'Как в системе',
}

export const themeName = (theme: Theme): string => NAMES[theme]
