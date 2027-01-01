// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'

import { AppError } from '../kernel/app-error'
import { useSubmit } from './use-submit'

enableAutoUnmount(afterEach)

function open(action: () => Promise<void>) {
  const values = reactive({ title: '', points: Number.NaN })
  const Form = defineComponent({
    setup(_, { expose }) {
      const form = useSubmit(() => ({ ...values }), action)
      expose(form)
      const input = (field: 'title' | 'points') =>
        h('input', { name: field, 'aria-invalid': form.errors.value[field] ? true : undefined })
      return () => h('form', { onSubmit: form.submit }, [input('title'), input('points')])
    },
  })
  const wrapper = mount(Form, { attachTo: document.body })
  return { wrapper, values, form: wrapper.vm as unknown as Record<string, unknown> }
}

it('показывает ошибку у поля и ставит туда фокус', async () => {
  const violations = [{ field: 'points', message: 'От 1 до 1000' }]
  const { wrapper, form } = open(() => Promise.reject(new AppError('VALIDATION', violations)))
  await wrapper.trigger('submit')
  await flushPromises()

  expect(form.errors).toEqual({ points: 'От 1 до 1000' })
  expect(form.formError).toBeUndefined()
  expect(document.activeElement?.getAttribute('name')).toBe('points')
})

it('ошибка исчезает, когда поле исправили, а у остальных остаётся', async () => {
  const violations = [
    { field: 'title', message: 'Введите название' },
    { field: 'points', message: 'От 1 до 1000' },
  ]
  const { wrapper, values, form } = open(() =>
    Promise.reject(new AppError('VALIDATION', violations)),
  )
  await wrapper.trigger('submit')
  await flushPromises()

  values.title = 'Читать'
  expect(form.errors).toEqual({ points: 'От 1 до 1000' })
  values.points = 5
  expect(form.errors).toEqual({})
  expect(form.formError).toBeUndefined()
})

it('ошибку незнакомого поля не теряет, а показывает для всей формы', async () => {
  const violations = [{ field: 'version', message: 'Устарела' }]
  const { wrapper, form } = open(() => Promise.reject(new AppError('VALIDATION', violations)))
  await wrapper.trigger('submit')
  await flushPromises()

  expect(form.formError).toMatchObject({ code: 'VALIDATION' })
})

it('пока форма отправляется, вторая отправка невозможна', async () => {
  const action = vi.fn(() => new Promise<void>(() => undefined))
  const { wrapper } = open(action)
  await wrapper.trigger('submit')
  await wrapper.trigger('submit')

  expect(action).toHaveBeenCalledOnce()
})
