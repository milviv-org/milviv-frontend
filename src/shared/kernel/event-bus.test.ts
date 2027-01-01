import { expect, it, vi } from 'vitest'

import { createEventBus } from './event-bus'

interface Events {
  done: { id: string }
  other: null
}

it('доставляет событие только своим подписчикам', () => {
  const bus = createEventBus<Events>()
  const onDone = vi.fn()
  const onOther = vi.fn()
  bus.subscribe('done', onDone)
  bus.subscribe('other', onOther)

  bus.publish('done', { id: '1' })

  expect(onDone).toHaveBeenCalledExactlyOnceWith({ id: '1' })
  expect(onOther).not.toHaveBeenCalled()
})

it('после отписки событие не приходит', () => {
  const bus = createEventBus<Events>()
  const handler = vi.fn()
  const unsubscribe = bus.subscribe('done', handler)

  unsubscribe()
  bus.publish('done', { id: '1' })

  expect(handler).not.toHaveBeenCalled()
})

it('сбой одного подписчика не мешает остальным', () => {
  const rethrow = vi.spyOn(globalThis, 'queueMicrotask').mockImplementation(() => undefined)
  const bus = createEventBus<Events>()
  const healthy = vi.fn()
  bus.subscribe('done', () => {
    throw new Error('сбой')
  })
  bus.subscribe('done', healthy)

  bus.publish('done', { id: '1' })

  expect(healthy).toHaveBeenCalledOnce()
  expect(rethrow).toHaveBeenCalledOnce()
})
