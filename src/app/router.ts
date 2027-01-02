import {
  createRouter,
  type RouteComponent,
  type RouteRecordRaw,
  type Router,
  type RouterHistory,
} from 'vue-router'

import { loadLoginPage, loadRegisterPage, type Session } from '@/contexts/identity'

import {
  loadGoalPage,
  loadGoalsPage,
  loadProjectPage,
  loadProjectsPage,
  loadTasksPage,
} from '@/contexts/work'

import NotFoundPage from './pages/NotFoundPage.vue'
import SectionStub from './pages/SectionStub.vue'
import { returnQuery } from './return-address'
import { ALL_SECTIONS } from './sections'

declare module 'vue-router' {
  interface RouteMeta {
    /** Название во вкладке браузера и в шапке телефона. */
    title: string
    /** Страница для тех, кто не вошёл. Меню на ней нет. */
    guest?: boolean
    /** Какой раздел выделить в меню. */
    section?: string
    /** Страница одного объекта: имя маршрута списка, куда ведёт «Назад». */
    parent?: string
  }
}

/** Готовые разделы. У остальных пока заглушка. */
const SECTION_PAGES: Readonly<Record<string, RouteComponent | undefined>> = {
  tasks: loadTasksPage,
  projects: loadProjectsPage,
  goals: loadGoalsPage,
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: loadLoginPage,
    meta: { title: 'Вход', guest: true },
  },
  {
    path: '/register',
    name: 'register',
    component: loadRegisterPage,
    meta: { title: 'Регистрация', guest: true },
  },
  ...ALL_SECTIONS.map(({ name, path, title }) => ({
    path,
    name,
    component: SECTION_PAGES[name] ?? SectionStub,
    meta: { title, section: name },
  })),
  {
    path: '/projects/:id',
    name: 'project',
    component: loadProjectPage,
    props: true,
    meta: { title: 'Проект', section: 'projects', parent: 'projects' },
  },
  {
    path: '/goals/:id',
    name: 'goal',
    component: loadGoalPage,
    props: true,
    meta: { title: 'Цель', section: 'goals', parent: 'goals' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundPage,
    meta: { title: 'Страница не найдена' },
  },
]

export function createAppRouter(session: Pick<Session, 'restore'>, history: RouterHistory): Router {
  const router = createRouter({
    history,
    routes,
    scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
  })

  router.beforeEach(async (to) => {
    const user = await session.restore()
    if (to.meta.guest) return user ? { name: 'today' } : true
    return user ? true : { name: 'login', query: returnQuery(to.fullPath) }
  })

  return router
}
