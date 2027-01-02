import type { RouteRecordRaw } from 'vue-router'

import { loadAppearancePage, loadNotificationsPage, loadSoundsPage } from '@/contexts/preferences'
import { loadQuestionsPage } from '@/contexts/reflection'
import { loadHiddenRewardsPage } from '@/contexts/rewards'

import { SETTINGS } from './sections'

const page = (path: string, name: string, title: string) => ({
  path,
  name,
  meta: { title, parent: SETTINGS.name },
})

/** Настройки — одна страница с вложенными разделами: меню слева не перерисовывается. */
export const settingsRoutes: RouteRecordRaw = {
  path: SETTINGS.path,
  component: () => import('./pages/settings/SettingsPage.vue'),
  meta: { title: SETTINGS.title, section: SETTINGS.name },
  children: [
    {
      path: '',
      name: SETTINGS.name,
      component: () => import('./pages/settings/SettingsHome.vue'),
    },
    {
      ...page('appearance', 'settings-appearance', 'Внешний вид'),
      component: loadAppearancePage,
    },
    { ...page('sounds', 'settings-sounds', 'Звуки'), component: loadSoundsPage },
    {
      ...page('notifications', 'settings-notifications', 'Уведомления'),
      component: loadNotificationsPage,
    },
    { ...page('reflection', 'reflection-questions', 'Рефлексия'), component: loadQuestionsPage },
    {
      ...page('hidden-rewards', 'hidden-rewards', 'Скрытые награды'),
      component: loadHiddenRewardsPage,
    },
    {
      ...page('account', 'settings-account', 'Аккаунт'),
      component: () => import('./pages/settings/AccountPage.vue'),
    },
  ],
}
