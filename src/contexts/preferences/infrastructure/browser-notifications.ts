import type { Notifications } from '../application/ports'

/** Уведомления операционной системы. Работают, пока приложение открыто. */
export function createBrowserNotifications(): Notifications {
  const shown = new Set<Notification>()
  const isSupported = 'Notification' in window

  return {
    permission: () => (isSupported ? Notification.permission : 'unsupported'),
    ask: async () => (isSupported ? await Notification.requestPermission() : 'unsupported'),
    show({ id, title, text, onOpen }) {
      try {
        const notification = new Notification(title, { body: text, tag: id, lang: 'ru' })
        shown.add(notification)
        notification.onclose = () => shown.delete(notification)
        notification.onclick = () => {
          window.focus()
          notification.close()
          onOpen()
        }
        return true
      } catch {
        // Chrome на Android так умеет только из service worker.
        return false
      }
    },
    closeAll() {
      for (const notification of shown) notification.close()
      shown.clear()
    },
  }
}
