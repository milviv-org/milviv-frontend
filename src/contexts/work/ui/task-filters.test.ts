// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { defineComponent } from 'vue'
import { createMemoryHistory, createRouter, type LocationQuery } from 'vue-router'

import { parseFilters, toQuery, useTaskFilters } from './task-filters'

it('по умолчанию показывает первую страницу активных и не пишет это в адрес', () => {
  const filters = parseFilters({})
  expect(filters).toEqual({ tab: 'active', projectId: null, goalId: null, text: null, page: 1 })
  expect(toQuery(filters)).toEqual({})
})

it('фильтр из адреса возвращается в тот же адрес', () => {
  const query = { status: 'completed', project: 'p', goal: 'g', q: 'отчёт', page: '3' }
  expect(toQuery(parseFilters(query))).toEqual(query)
})

it.each<LocationQuery>([
  { status: 'toString' },
  { status: ['completed', 'all'] },
  { page: '-2' },
  { page: 'два' },
  { project: '' },
  { q: '  ' },
  { q: ['a', 'b'] },
])('испорченный адрес %j не ломает список', (query) => {
  expect(toQuery(parseFilters(query))).toEqual({})
})

it('слишком длинный запрос из адреса обрезает, а не получает ошибку сервера', () => {
  expect(parseFilters({ q: 'я'.repeat(300) }).text).toHaveLength(100)
})

it('«Назад» после сброса возвращает запрос целиком, а не по частям', async () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { render: () => null } }],
  })
  await router.push('/')
  const Page = defineComponent((_, { expose }) => {
    expose(useTaskFilters())
    return () => null
  })
  const page = mount(Page, { global: { plugins: [router] } })
  const filters = page.vm as unknown as { text: string; clear: () => void }
  const search = async (value: string) => {
    filters.text = value
    await flushPromises()
  }

  await search('от')
  await search('отчёт')
  filters.clear()
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({})

  router.back()
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({ q: 'отчёт' })
  router.back()
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({})
})
