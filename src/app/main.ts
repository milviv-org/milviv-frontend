import '@/shared/design/index.css'

import { createApp } from 'vue'

import { errorText } from '@/shared/text/error-text'
import { toast } from '@/shared/ui'

import App from './App.vue'
import { compose } from './compose'

const app = createApp(App)

// Сюда попадает то, что не обработал сам экран, то есть ошибки в коде.
app.config.errorHandler = (error) => {
  toast.show({ kind: 'error', title: errorText(error) })
  reportError(error)
}

compose(app)
app.mount('#app')
