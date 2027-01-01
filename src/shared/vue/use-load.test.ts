import { afterEach, expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { useLoad } from './use-load'

let scope = effectScope()
afterEach(() => {
  scope.stop()
  scope = effectScope()
})

interface PendingRequest {
  readonly page: number
  readonly signal: AbortSignal
  readonly resolve: (data: string) => void
  readonly reject: (error: unknown) => void
}

/** Экран со страницами, где тест сам решает, когда и чем ответит сервер. */
function openScreen() {
  const page = ref(1)
  const requests: PendingRequest[] = []
  const screen = scope.run(() =>
    useLoad(
      () => page.value,
      (page, signal) =>
        new Promise<string>((resolve, reject) => {
          requests.push({ page, signal, resolve, reject })
        }),
    ),
  )
  const request = (index: number) => {
    const found = requests[index]
    if (!found) throw new Error(`Запроса ${index} не было`)
    return found
  }
  if (!screen) throw new Error('Экран не открылся')
  return { ...screen, page, requests, request }
}

/** Даёт завершиться обработке ответа. */
const settle = () => new Promise((resolve) => setTimeout(resolve))

it('загружает данные при открытии экрана', async () => {
  const { data, isLoading, request } = openScreen()
  expect(isLoading.value).toBe(true)

  request(0).resolve('первая')
  await settle()

  expect(data.value).toBe('первая')
  expect(isLoading.value).toBe(false)
})

it('при смене параметров держит прежние данные, пока грузятся новые', async () => {
  const { data, isLoading, page, request } = openScreen()
  request(0).resolve('первая')
  await settle()

  page.value = 2
  await nextTick()
  expect(request(1).page).toBe(2)
  expect(data.value).toBe('первая')
  expect(isLoading.value).toBe(true)

  request(1).resolve('вторая')
  await settle()
  expect(data.value).toBe('вторая')
})

it('поздний ответ на старый запрос не затирает новый', async () => {
  const { data, page, request } = openScreen()
  page.value = 2
  await nextTick()
  expect(request(0).signal.aborted).toBe(true)

  request(1).resolve('вторая')
  await settle()
  request(0).resolve('первая')
  await settle()

  expect(data.value).toBe('вторая')
})

it('отмена старого запроса не выглядит ошибкой и не снимает признак загрузки', async () => {
  const { error, isLoading, page, request } = openScreen()
  page.value = 2
  await nextTick()

  request(0).reject(new DOMException('Aborted', 'AbortError'))
  await settle()

  expect(error.value).toBeUndefined()
  expect(isLoading.value).toBe(true)
})

it('сообщает об ошибке и умеет повторить', async () => {
  const { data, error, isLoading, reload, request } = openScreen()
  const failure = new Error('сбой')
  request(0).reject(failure)
  await settle()
  expect(error.value).toBe(failure)
  expect(isLoading.value).toBe(false)

  const repeated = reload()
  expect(error.value).toBeUndefined()
  request(1).resolve('первая')
  await repeated
  expect(data.value).toBe('первая')
})

it('при закрытии экрана отменяет запрос и больше не загружает', async () => {
  const { data, page, requests, request } = openScreen()
  scope.stop()
  expect(request(0).signal.aborted).toBe(true)

  request(0).resolve('первая')
  page.value = 2
  await settle()

  expect(data.value).toBeUndefined()
  expect(requests).toHaveLength(1)
})
