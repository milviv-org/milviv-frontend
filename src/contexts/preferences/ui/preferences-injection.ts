import { createInjection } from '@/shared/vue/injection'

import type { Reminders } from '../application/reminders'
import type { Sounds } from '../application/sounds'

export interface Preferences {
  readonly sounds: Sounds
  readonly reminders: Reminders
  /** Пользователь вошёл: загружаем его звуки и следим за задачами. */
  start(): void
  /** Пользователь вышел: о его задачах больше не напоминаем. */
  stop(): void
  tasksChanged(): void
}

export const { provide: providePreferences, use: usePreferences } =
  createInjection<Preferences>('preferences')
