// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import { AppError } from '@/shared/kernel/app-error'
import { createEventBus } from '@/shared/kernel/event-bus'
import { AppUiProvider } from '@/shared/ui'

import type { WorkEvents } from '../../application/events'
import type { ProjectRepository } from '../../application/ports'
import { createProgress, createProject } from '../../domain/project-fixture'
import { createTask } from '../../domain/task-fixture'
import { createEditors } from '../editors'
import { provideWork, type Work } from '../work-injection'
import ProjectPage from './ProjectPage.vue'

enableAutoUnmount(afterEach)

const get = vi.fn<ProjectRepository['get']>()
const progressOf = vi.fn<Work['progress']['projects']>()

beforeEach(() => {
  vi.resetAllMocks()
  get.mockResolvedValue(createProject())
  progressOf.mockResolvedValue(new Map())
})

async function openProject() {
  const events = createEventBus<WorkEvents>()
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/projects', name: 'projects', component: { template: '<p>Список</p>' } },
      { path: '/projects/:id', name: 'project', component: ProjectPage, props: true },
    ],
  })
  const work = {
    tasks: { list: () => Promise.resolve({ items: [], hasNext: false }) },
    projects: { get },
    progress: { projects: progressOf },
    parents: { projects: () => Promise.resolve([]), goals: () => Promise.resolve([]) },
    events,
    editors: createEditors(),
  } as unknown as Work
  await router.push('/projects/p1')
  const page = mount(
    { components: { AppUiProvider }, template: '<AppUiProvider><RouterView /></AppUiProvider>' },
    { global: { plugins: [router, (app) => provideWork(app, work)] } },
  )
  await flushPromises()
  return { events, page, router }
}

it('после выполнения задачи прогресс обновляется', async () => {
  const { events, page } = await openProject()
  expect(page.text()).not.toContain('из 2 задач')

  progressOf.mockResolvedValue(
    new Map([['p1', createProgress({ active: 1, completed: 1, percent: 50 })]]),
  )
  events.publish('taskCompleted', { task: createTask(), pointsAwarded: 2 })
  await flushPromises()
  expect(page.text()).toContain('из 2 задач')
})

it('после удаления возвращает к списку и удалённый проект не запрашивает', async () => {
  const { events, router } = await openProject()
  events.publish('projectRemoved', { projectId: 'p1' })
  await flushPromises()

  expect(router.currentRoute.value.name).toBe('projects')
  expect(get).toHaveBeenCalledOnce()
})

it('удаление другого проекта страницу не закрывает', async () => {
  const { events, router } = await openProject()
  events.publish('projectRemoved', { projectId: 'p2' })
  await flushPromises()
  expect(router.currentRoute.value.name).toBe('project')
})

it('в закрытый проект не предлагает добавить задачу', async () => {
  get.mockResolvedValue(createProject({ status: 'COMPLETED' }))
  const { page } = await openProject()
  expect(page.text()).toContain('Завершён')
  expect(page.text()).not.toContain('Добавить задачу')
})

it('проекта нет — говорит об этом и ведёт к списку', async () => {
  get.mockRejectedValue(new AppError('NOT_FOUND'))
  const { page } = await openProject()
  expect(page.text()).toContain('Проект не найден')
  expect(page.find('a').attributes('href')).toBe('/projects')
})
