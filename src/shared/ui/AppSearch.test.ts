// @vitest-environment happy-dom
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import AppSearch from './AppSearch.vue'

enableAutoUnmount(afterEach)
beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

function open(modelValue: string | null = null) {
  const wrapper = mount(AppSearch, { props: { label: 'Поиск', modelValue } })
  const sent = () => (wrapper.emitted('update:modelValue') ?? []).flat()
  return { wrapper, input: wrapper.get('input'), sent }
}

it('ждёт, пока пользователь допечатает, и отправляет запрос один раз', async () => {
  const { input, sent } = open()
  await input.setValue('от')
  vi.advanceTimersByTime(200)
  await input.setValue(' отчёт ')
  vi.advanceTimersByTime(200)
  expect(sent()).toEqual([])

  vi.advanceTimersByTime(100)
  expect(sent()).toEqual(['отчёт'])
})

it('по Enter ищет сразу и не повторяет запрос после паузы', async () => {
  const { input, sent } = open()
  await input.setValue('отчёт')
  await input.trigger('keydown', { key: 'Enter' })
  vi.runAllTimers()

  expect(sent()).toEqual(['отчёт'])
})

it('не стирает то, что допечатали, пока применялся прошлый запрос', async () => {
  const { wrapper, input } = open()
  await input.setValue('от')
  vi.advanceTimersByTime(300)
  await input.setValue('отчёт')
  await wrapper.setProps({ modelValue: 'от' })

  expect(input.element.value).toBe('отчёт')
})

it('показывает запрос, который изменили снаружи: «Назад» или сброс фильтров', async () => {
  const { wrapper, input } = open('отчёт')
  await wrapper.setProps({ modelValue: null })
  expect(input.element.value).toBe('')
})

it('крестик очищает сразу', async () => {
  const { wrapper, sent } = open('отчёт')
  await wrapper.get('button').trigger('click')
  expect(sent()).toEqual([null])
})

it('после ухода со страницы ничего не отправляет', async () => {
  const { wrapper, input, sent } = open()
  await input.setValue('отчёт')
  wrapper.unmount()
  vi.runAllTimers()
  expect(sent()).toEqual([])
})
