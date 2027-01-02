// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'

import AppPagedList from './AppPagedList.vue'

const empty = { items: [], hasNext: false }

function openPage(page: number) {
  return mount(AppPagedList, {
    props: { page, data: undefined, error: undefined, loading: true },
    slots: { default: 'Список', empty: 'Пусто', skeleton: 'Загрузка' },
  })
}

it('пока данных нет, показывает заготовку, потом список', async () => {
  const list = openPage(1)
  expect(list.text()).toBe('Загрузка')
  await list.setProps({ data: { items: ['задача'], hasNext: false }, loading: false })
  expect(list.text()).toContain('Список')
})

it('опустевшая страница сменяется предыдущей', async () => {
  const list = openPage(3)
  await list.setProps({ data: empty })
  expect(list.emitted('update:page')).toEqual([[2]])
})

it('пустая первая страница — пустой список', async () => {
  const list = openPage(1)
  await list.setProps({ data: empty })
  expect(list.text()).toContain('Пусто')
  expect(list.emitted('update:page')).toBeUndefined()
})
