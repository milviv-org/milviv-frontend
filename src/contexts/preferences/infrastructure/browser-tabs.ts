import type { Tabs } from '../application/ports'

const LOCK = 'milviv:task-watch'

/** Вкладки одного браузера. В сообщениях между ними данных нет. */
export function createBrowserTabs(channel: BroadcastChannel): Tabs {
  return {
    lead(signal, work) {
      const untilAborted = () =>
        new Promise<void>((resolve) => {
          work()
          signal.addEventListener('abort', () => resolve(), { once: true })
        })
      // Отмена ожидания — обычный выход из аккаунта, а не ошибка.
      navigator.locks
        .request(LOCK, { signal }, () => (signal.aborted ? undefined : untilAborted()))
        .catch((error: unknown) => {
          if (!signal.aborted) throw error
        })
    },
    tellTasksChanged: () => channel.postMessage(null),
    onTasksChanged: (handler, signal) => channel.addEventListener('message', handler, { signal }),
  }
}
