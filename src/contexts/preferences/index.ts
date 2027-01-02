import { useLocalStorage } from '@vueuse/core'
import { ref, shallowRef } from 'vue'

import type { HttpClient } from '@/shared/http/http-client'

import type { ReadActiveTasks } from './application/ports'
import { createReminders } from './application/reminders'
import { createSounds } from './application/sounds'
import { createTaskWatch, type TaskWatch } from './application/task-watch'
import type { SoundChoices } from './domain/sound'
import { createBrowserNotifications } from './infrastructure/browser-notifications'
import { createBrowserTabs } from './infrastructure/browser-tabs'
import { createHttpSoundRepository } from './infrastructure/http-sound-repository'
import { createWebAudioPlayer } from './infrastructure/web-audio-player'
import type { Preferences } from './ui/preferences-injection'
import { createTaskAlerts } from './ui/task-alerts'

export type { Preferences }
export { providePreferences, usePreferences } from './ui/preferences-injection'
export { themeName } from './ui/theme-text'

interface PreferencesOptions {
  readonly http: HttpClient
  readonly readActiveTasks: ReadActiveTasks
  readonly openTask: (id: string) => void
}

export function createPreferences(options: PreferencesOptions): Preferences {
  const { http, readActiveTasks, openTask } = options
  const notifications = createBrowserNotifications()
  const tabs = createBrowserTabs(new BroadcastChannel('milviv:tasks'))

  const sounds = createSounds(createHttpSoundRepository(http), createWebAudioPlayer(), {
    isOn: useLocalStorage('milviv:sounds', true),
    choices: shallowRef<SoundChoices | null>(null),
  })
  const reminders = createReminders(notifications, {
    isOn: useLocalStorage('milviv:reminders', false),
    isAsking: ref(false),
    permission: ref(notifications.permission()),
  })
  const alerts = createTaskAlerts({ sounds, notifications, openTask })

  let controller = new AbortController()
  let watch: TaskWatch | undefined

  function stop() {
    controller.abort()
    watch = undefined
    sounds.clear()
    notifications.closeAll()
  }

  return {
    sounds,
    reminders,
    start() {
      stop()
      controller = new AbortController()
      const { signal } = controller
      const started = createTaskWatch({
        readTasks: readActiveTasks,
        areRemindersOn: () => reminders.status() === 'on',
        alerts,
      })
      watch = started
      tabs.onTasksChanged(started.refresh, signal)
      tabs.lead(signal, () => started.start(signal))
      // Не загрузились — играют звуки по умолчанию.
      sounds.load(signal).catch(() => undefined)
    },
    stop,
    tasksChanged() {
      watch?.refresh()
      tabs.tellTasksChanged()
    },
  }
}

export const loadAppearancePage = () => import('./ui/AppearancePage.vue')
export const loadSoundsPage = () => import('./ui/sounds/SoundsPage.vue')
export const loadNotificationsPage = () => import('./ui/NotificationsPage.vue')
