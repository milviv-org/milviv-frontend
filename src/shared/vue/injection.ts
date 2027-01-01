import { inject, type App, type InjectionKey } from 'vue'

/** Типизированная пара «положить в приложение / достать в компоненте». */
export function createInjection<T>(name: string) {
  const key: InjectionKey<T> = Symbol(name)

  return {
    provide: (app: App, value: T) => app.provide(key, value),
    use(): T {
      const value = inject(key)
      if (value === undefined) throw new Error(`${name} не подключён в app/compose.ts`)
      return value
    },
  }
}
