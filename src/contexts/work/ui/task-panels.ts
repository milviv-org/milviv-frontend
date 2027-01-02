import type { Component } from 'vue'

/** Места на экранах задач для других контекстов. Чем их заполнить, решает `app`. */
export interface TaskPanels {
  /** Под только что выполненной задачей. Свойства: `taskId`, `taskPage` — адрес её страницы. */
  readonly afterCompletion: Component
  /** Раздел «Планы» на странице задачи. Свойства: `taskId`, `taskTitle`, `status`. */
  readonly plansSection: Component
  /** Раздел «Рефлексия» там же. Свойства: `taskId`, `status`. */
  readonly reflectionSection: Component
}
