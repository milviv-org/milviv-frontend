import type { Component } from 'vue'

/** Места на экранах задач для других контекстов. Чем их заполнить, решает `app`. */
export interface TaskPanels {
  /** Под только что выполненной задачей. Свойства: `taskId`, `taskPage` — адрес её страницы. */
  readonly afterCompletion: Component
  /** Раздел на странице задачи. Свойства: `taskId`, `status`. */
  readonly onTaskPage: Component
}
