import type { Component } from 'vue'
import IconBell from '~icons/lucide/bell'
import IconLock from '~icons/lucide/lock'
import IconPalette from '~icons/lucide/palette'
import IconPen from '~icons/lucide/pen-line'
import IconUser from '~icons/lucide/user'
import IconSound from '~icons/lucide/volume-2'

interface SettingsSection {
  /** Имя маршрута. */
  readonly name: string
  readonly title: string
  readonly icon: Component
}

export const SETTINGS_SECTIONS = [
  { name: 'settings-appearance', title: 'Внешний вид', icon: IconPalette },
  { name: 'settings-sounds', title: 'Звуки', icon: IconSound },
  { name: 'settings-notifications', title: 'Уведомления', icon: IconBell },
  { name: 'reflection-questions', title: 'Рефлексия', icon: IconPen },
  { name: 'hidden-rewards', title: 'Скрытые награды', icon: IconLock },
  { name: 'settings-account', title: 'Аккаунт', icon: IconUser },
] as const satisfies readonly SettingsSection[]
