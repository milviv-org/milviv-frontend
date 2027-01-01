import type { Component } from 'vue'
import IconCalendar from '~icons/lucide/calendar'
import IconChart from '~icons/lucide/chart-column'
import IconFolder from '~icons/lucide/folder-kanban'
import IconGift from '~icons/lucide/gift'
import IconListChecks from '~icons/lucide/list-checks'
import IconSettings from '~icons/lucide/settings'
import IconSparkles from '~icons/lucide/sparkles'
import IconSun from '~icons/lucide/sun'
import IconTarget from '~icons/lucide/target'

export interface Section {
  readonly name: string
  readonly path: string
  readonly title: string
  readonly icon: Component
  /** Есть в нижней панели телефона. Остальные разделы — в панели «Ещё». */
  readonly inTabBar?: boolean
}

/** Разделы меню в том порядке, в котором их видит пользователь. */
export const MAIN_SECTIONS: readonly Section[] = [
  { name: 'today', path: '/', title: 'Сегодня', icon: IconSun, inTabBar: true },
  { name: 'tasks', path: '/tasks', title: 'Задачи', icon: IconListChecks, inTabBar: true },
  { name: 'projects', path: '/projects', title: 'Проекты', icon: IconFolder },
  { name: 'goals', path: '/goals', title: 'Цели', icon: IconTarget },
  { name: 'calendar', path: '/calendar', title: 'Календарь', icon: IconCalendar, inTabBar: true },
  { name: 'rewards', path: '/rewards', title: 'Награды', icon: IconGift, inTabBar: true },
  { name: 'statistics', path: '/statistics', title: 'Статистика', icon: IconChart },
  { name: 'assistant', path: '/assistant', title: 'Ассистент', icon: IconSparkles },
]

export const SETTINGS: Section = {
  name: 'settings',
  path: '/settings',
  title: 'Настройки',
  icon: IconSettings,
}

export const ALL_SECTIONS = [...MAIN_SECTIONS, SETTINGS]
