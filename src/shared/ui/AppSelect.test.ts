// @vitest-environment happy-dom
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, expect, it } from 'vitest'

import AppSelect from './AppSelect.vue'

enableAutoUnmount(afterEach)

const openSelect = (modelValue: string | null) =>
  mount(AppSelect, {
    props: { modelValue, options: [], label: 'Проект', placeholder: 'Без проекта' },
  }).find('.mv-select__value')

it('пока список грузится, не выдаёт выбранное за пустое', () => {
  expect(openSelect('p1').text()).toBe('…')
  expect(openSelect(null).text()).toBe('Без проекта')
})
