// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'

import { AppError } from '@/shared/kernel/app-error'

import type { Session } from '../application/session'
import LoginPage from './LoginPage.vue'
import { provideSession } from './session-injection'

enableAutoUnmount(afterEach)

it('после отказа просит ввести пароль заново и не уточняет причину', async () => {
  const signIn = vi.fn<Session['signIn']>().mockRejectedValue(new AppError('UNAUTHORIZED'))
  const wrapper = mount(LoginPage, {
    attachTo: document.body,
    global: {
      plugins: [(app) => provideSession(app, { signIn } as unknown as Session)],
      mocks: { $route: { query: {} } },
      stubs: { RouterLink: true },
    },
  })
  const password = wrapper.get<HTMLInputElement>('[type=password]')
  await wrapper.get('[type=email]').setValue('anna@example.ru')
  await password.setValue('milviv2026')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(signIn).toHaveBeenCalledWith({ email: 'anna@example.ru', password: 'milviv2026' })
  expect(wrapper.get('[role=alert]').text()).toBe('Неверный email или пароль')
  expect(password.element.value).toBe('')
  expect(document.activeElement).toBe(password.element)
})
