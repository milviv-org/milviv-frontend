// @vitest-environment happy-dom
// Поведение Reka UI здесь не проверяем, только то, что добавили сами.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import { AppButton, AppDialog, AppInput, AppProgress } from '.'

enableAutoUnmount(afterEach)

describe('AppButton', () => {
  it('во время загрузки не пропускает нажатия и отправку формы', async () => {
    const onClick = vi.fn()
    const button = mount(AppButton, { props: { loading: true, onClick } })
    const event = new MouseEvent('click', { cancelable: true })
    button.element.dispatchEvent(event)

    expect(onClick).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(true)

    await button.setProps({ loading: false })
    await button.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('отправляет форму, только если об этом попросили', () => {
    expect(mount(AppButton).attributes('type')).toBe('button')
    expect(mount(AppButton, { attrs: { type: 'submit' } }).attributes('type')).toBe('submit')
  })
})

describe('AppInput', () => {
  it('связывает поле с подписью и ошибкой, атрибуты отдаёт полю', () => {
    const wrapper = mount(AppInput, {
      props: { modelValue: '', label: 'Почта', hint: 'Подсказка', error: 'Введите почту' },
      attrs: { type: 'email' },
    })
    const input = wrapper.get('input')

    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes()).toMatchObject({ type: 'email', 'aria-invalid': 'true' })
    const messageId = input.attributes('aria-describedby') ?? ''
    expect(wrapper.get(`[id="${messageId}"]`).text()).toBe('Введите почту')
    expect(wrapper.text()).not.toContain('Подсказка')
  })
})

describe('AppDialog', () => {
  const pressEscape = async () => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    )
    await nextTick()
  }

  it.each([
    { locked: false, closes: true },
    { locked: true, closes: false },
  ])('locked=$locked: Esc закрывает окно — $closes', async ({ locked, closes }) => {
    const wrapper = mount(AppDialog, {
      attachTo: document.body,
      props: { title: 'Окно', open: true, locked },
      slots: { default: 'Текст' },
    })
    await nextTick()
    await pressEscape()

    expect(wrapper.emitted('update:open')).toEqual(closes ? [[false]] : undefined)
  })
})

describe('AppProgress', () => {
  it.each([
    [7, 12, '58'],
    [0, 0, '0'],
    [13, 12, '100'],
  ])('%i из %i — %s%', (done, total, percent) => {
    const wrapper = mount(AppProgress, { props: { done, total, label: 'Задачи' } })
    expect(wrapper.attributes('aria-valuenow')).toBe(percent)
  })
})
