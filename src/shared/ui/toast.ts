import { readonly, shallowRef } from 'vue'

export interface ToastMessage {
  readonly kind: 'success' | 'error' | 'info'
  /** Что произошло, в прошедшем времени: «Задача выполнена». */
  readonly title: string
  readonly text?: string
  /** Кнопка в уведомлении, обычно «Вернуть». */
  readonly action?: { readonly label: string; readonly onSelect: () => void }
}

export interface ToastItem extends ToastMessage {
  readonly id: number
  /** Закрытое уведомление остаётся в списке, пока проигрывается анимация. */
  readonly isOpen: boolean
}

const LIMIT = 3

const items = shallowRef<readonly ToastItem[]>([])
let lastId = 0

/** Уведомления из любого места приложения. Показывает их AppUiProvider. */
export const toast = {
  items: readonly(items),

  show(message: ToastMessage): void {
    const open = items.value.filter((item) => item.isOpen)
    // Без сети падают сразу несколько запросов. Одинаковых уведомлений об этом не нужно.
    if (open.some((item) => isSame(item, message))) return
    items.value = [...open, { ...message, id: ++lastId, isOpen: true }].slice(-LIMIT)
  },

  close(id: number): void {
    items.value = items.value.map((item) => (item.id === id ? { ...item, isOpen: false } : item))
  },

  /** Убирает всё сразу. Нужно при выходе: в тексте могут быть данные пользователя. */
  clear(): void {
    items.value = []
  },
}

/** Сколько показывать, мс. Ошибка ждёт, пока её закроют; на кнопку нужно успеть нажать. */
export function toastDuration({ kind, action }: ToastMessage): number {
  if (kind === 'error') return Infinity
  return action ? 6000 : 4000
}

function isSame(a: ToastMessage, b: ToastMessage): boolean {
  return a.kind === b.kind && a.title === b.title && a.text === b.text
}
