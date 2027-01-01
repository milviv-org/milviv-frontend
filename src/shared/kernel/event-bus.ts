type Handler<Payload> = (payload: Payload) => void

export interface EventBus<Events> {
  publish<Name extends keyof Events>(name: Name, payload: Events[Name]): void
  /** Возвращает функцию отписки. */
  subscribe<Name extends keyof Events>(name: Name, handler: Handler<Events[Name]>): () => void
}

/** Синхронная шина: контексты реагируют друг на друга, не зная друг о друге. */
export function createEventBus<Events>(): EventBus<Events> {
  const handlers = new Map<keyof Events, Set<Handler<never>>>()

  return {
    publish(name, payload) {
      for (const handler of handlers.get(name) ?? []) {
        try {
          ;(handler as Handler<typeof payload>)(payload)
        } catch (error) {
          // Сбой подписчика не должен отменить уже случившееся событие.
          queueMicrotask(() => {
            throw error
          })
        }
      }
    },
    subscribe(name, handler) {
      const set = handlers.get(name) ?? new Set()
      handlers.set(name, set.add(handler))
      return () => set.delete(handler)
    },
  }
}
