// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { defineComponent, h, ref, type Component } from 'vue'

import { AppError } from '@/shared/kernel/app-error'
import { AppUiProvider, toast } from '@/shared/ui'

import type { NotificationPermission } from '../application/ports'
import { createReminders } from '../application/reminders'
import { createSounds } from '../application/sounds'
import { NO_CHOICES, type SoundChoices } from '../domain/sound'
import NotificationsPage from './NotificationsPage.vue'
import { providePreferences } from './preferences-injection'
import SoundsPage from './sounds/SoundsPage.vue'

enableAutoUnmount(afterEach)

const repository = { read: vi.fn(), save: vi.fn() }
const player = { play: vi.fn(), stop: vi.fn() }
const browser = { permission: vi.fn<() => NotificationPermission>(), ask: vi.fn() }

beforeEach(() => {
  vi.resetAllMocks()
  toast.clear()
  player.play.mockReturnValue(new Promise(() => undefined))
  repository.read.mockResolvedValue({ ...NO_CHOICES, TASK_COMPLETED: 'fanfare' })
  browser.permission.mockReturnValue('default')
})

async function open(page: Component) {
  const sounds = createSounds(repository, player, {
    isOn: ref(true),
    choices: ref<SoundChoices | null>(null),
  })
  const reminders = createReminders(browser, {
    isOn: ref(false),
    isAsking: ref(false),
    permission: ref<NotificationPermission>('default'),
  })
  const preferences = { sounds, reminders, start: vi.fn(), stop: vi.fn(), tasksChanged: vi.fn() }
  const Root = defineComponent(() => () => h(AppUiProvider, () => h(page)))
  const wrapper = mount(Root, {
    global: {
      plugins: [(app) => providePreferences(app, preferences)],
      stubs: { RouterLink: RouterLinkStub },
    },
  })
  await flushPromises()
  const button = (name: string) => {
    const found = wrapper
      .findAll('button')
      .find((item) => [item.text(), item.attributes('aria-label')].includes(name))
    if (!found) throw new Error(`Нет кнопки «${name}»`)
    return found
  }
  return { wrapper, sounds, button }
}

it('звук можно прослушать и остановить', async () => {
  const { button } = await open(SoundsPage)
  await button('Прослушать «Фанфары»').trigger('click')
  expect(player.play).toHaveBeenCalledWith('fanfare')
  await button('Остановить «Фанфары»').trigger('click')
  expect(player.stop).toHaveBeenCalled()
  expect(button('Прослушать «Фанфары»').exists()).toBe(true)
})

it('возвращает звук по умолчанию', async () => {
  repository.save.mockResolvedValue(NO_CHOICES)
  const { wrapper, button } = await open(SoundsPage)
  const reset = wrapper
    .findAll('button')
    .filter((item) => item.text() === 'По умолчанию' && item.attributes('disabled') === undefined)
  expect(reset).toHaveLength(1)
  await reset[0]?.trigger('click')
  await flushPromises()
  expect(repository.save).toHaveBeenCalledWith('TASK_COMPLETED', null)
  expect(button('Прослушать «Монетка»').exists()).toBe(true)
})

it('сбой сохранения показывает и оставляет прежний звук', async () => {
  repository.save.mockRejectedValue(new AppError('NETWORK'))
  const { wrapper, button } = await open(SoundsPage)
  await wrapper.findAll('.mv-sound-row__reset')[1]?.trigger('click')
  await flushPromises()
  expect(toast.items.value).toMatchObject([{ title: 'Не удалось сохранить звук' }])
  expect(button('Прослушать «Фанфары»').exists()).toBe(true)
})

it('общий выключатель останавливает звук и блокирует строки', async () => {
  const { wrapper, sounds, button } = await open(SoundsPage)
  await wrapper.get('[role="switch"]').trigger('click')
  expect(sounds.isOn.value).toBe(false)
  expect(button('Прослушать «Фанфары»').attributes('disabled')).toBeDefined()
  expect(wrapper.text()).toContain('Все звуки выключены')
})

it('запрет браузера объясняет и замечает, когда его сняли', async () => {
  browser.ask.mockResolvedValue('denied')
  const { wrapper, button } = await open(NotificationsPage)
  await wrapper.get('[role="switch"]').trigger('click')
  await flushPromises()
  expect(wrapper.get('[role="alert"]').text()).toContain('Уведомления запрещены')
  expect(wrapper.get('[role="switch"]').attributes('disabled')).toBeDefined()

  browser.permission.mockReturnValue('granted')
  await button('Проверить снова').trigger('click')
  expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  expect(wrapper.get('[role="switch"]').attributes('disabled')).toBeUndefined()
})
