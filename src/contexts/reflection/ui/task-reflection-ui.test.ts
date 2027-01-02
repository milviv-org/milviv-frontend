// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { AppError } from '@/shared/kernel/app-error'

import type { ReflectionCommands } from '../application/reflection-commands'
import type { TaskReflectionRepository } from '../application/ports'
import { createAnswer, createQuestion } from '../domain/question-fixture'
import { provideReflection, type Reflection } from './reflection-injection'
import ReflectionOffer from './ReflectionOffer.vue'
import TaskReflection from './TaskReflection.vue'

enableAutoUnmount(afterEach)

const get = vi.fn<TaskReflectionRepository['get']>()
const answer = vi.fn<ReflectionCommands['answer']>()
const helped = createQuestion()
const blocked = createQuestion({ id: 'q2', text: 'Что помешало?' })

beforeEach(() => vi.resetAllMocks())
afterEach(() => vi.useRealTimers())

const global = {
  plugins: [
    (app: Parameters<typeof provideReflection>[0]) =>
      provideReflection(app, { tasks: { get }, commands: { answer } } as unknown as Reflection),
  ],
  stubs: { RouterLink: true },
}

async function openSection(status: 'ACTIVE' | 'COMPLETED') {
  const section = mount(TaskReflection, { props: { taskId: 't1', status }, global })
  await flushPromises()
  return section
}

it('до выполнения показывает вопросы, после — сразу поля для ответов', async () => {
  get.mockResolvedValue({ questions: [helped], answers: [] })
  const section = await openSection('ACTIVE')
  expect(section.text()).toContain('Что помогло?')
  expect(section.find('textarea').exists()).toBe(false)

  await section.setProps({ status: 'COMPLETED' })
  expect(section.find('textarea').exists()).toBe(true)
  expect(get).toHaveBeenCalledOnce()
})

it('сохранённый ответ становится текстом, остальные вопросы ждут', async () => {
  get.mockResolvedValue({ questions: [helped, blocked], answers: [] })
  answer.mockResolvedValue({ questions: [helped, blocked], answers: [createAnswer()] })
  const section = await openSection('COMPLETED')
  expect(section.find('[type="submit"]').attributes('disabled')).toBeDefined()

  await section.find('textarea').setValue('Тишина')
  await section.find('form').trigger('submit')
  await flushPromises()

  expect(section.find('article').text()).toContain('Тишина')
  expect(section.findAll('textarea')).toHaveLength(1)
})

it('если на вопрос уже ответили в другом месте, введённое не теряется', async () => {
  get.mockResolvedValueOnce({ questions: [helped, blocked], answers: [] })
  get.mockResolvedValueOnce({ questions: [helped, blocked], answers: [createAnswer()] })
  answer.mockRejectedValue(new AppError('CONFLICT'))
  const section = await openSection('COMPLETED')
  await section.findAll('textarea')[1]?.setValue('Телефон')
  await section.find('form').trigger('submit')
  await flushPromises()

  expect(section.find('textarea').element.value).toBe('Телефон')
  expect(section.find('[role="alert"]').text()).toContain('уже ответили')
})

async function openOffer() {
  vi.useFakeTimers()
  const offer = mount(ReflectionOffer, { props: { taskId: 't1', taskPage: '/tasks/t1' }, global })
  await vi.advanceTimersByTimeAsync(900)
  const before = offer.text()
  await vi.advanceTimersByTimeAsync(200)
  return { before, offer }
}

it('предлагает ответить после поощрения, «Позже» убирает предложение', async () => {
  get.mockResolvedValue({ questions: [helped, blocked], answers: [] })
  const { before, offer } = await openOffer()
  expect(before).toBe('')
  expect(offer.text()).toContain('2 вопроса')

  await offer.findAll('button')[1]?.trigger('click')
  expect(offer.text()).toBe('')
})

it('если рефлексия отключена, ничего не предлагает', async () => {
  get.mockResolvedValue({ questions: [], answers: [] })
  const { offer } = await openOffer()
  expect(offer.text()).toBe('')
})
