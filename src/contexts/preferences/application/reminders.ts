import type { NotificationPermission, Notifications } from './ports'

export type RemindersStatus = 'off' | 'asking' | 'on' | 'denied' | 'unsupported'

export interface Reminders {
  status(): RemindersStatus
  /** Спрашивает разрешение браузера. Без него напоминания остаются выключенными. */
  enable(): Promise<void>
  disable(): void
  /** Перечитывает разрешение: его меняют в настройках браузера, а не у нас. */
  check(): void
}

interface RemindersState {
  /** Выбор пользователя. Запоминается на этом устройстве. */
  readonly isOn: { value: boolean }
  readonly isAsking: { value: boolean }
  readonly permission: { value: NotificationPermission }
}

export function createReminders(
  notifications: Pick<Notifications, 'permission' | 'ask'>,
  { isOn, isAsking, permission }: RemindersState,
): Reminders {
  return {
    status() {
      if (isAsking.value) return 'asking'
      if (permission.value === 'denied' || permission.value === 'unsupported') {
        return permission.value
      }
      return isOn.value && permission.value === 'granted' ? 'on' : 'off'
    },
    async enable() {
      isAsking.value = true
      try {
        permission.value = await notifications.ask()
        isOn.value = permission.value === 'granted'
      } finally {
        isAsking.value = false
      }
    },
    disable() {
      isOn.value = false
    },
    check() {
      permission.value = notifications.permission()
    },
  }
}
