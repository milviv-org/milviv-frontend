// Витрина компонентов для разработки. В сборку не попадает: собирается только index.html.
import '@/shared/design/index.css'

import { createApp } from 'vue'

import UiKitPage from './UiKitPage.vue'

createApp(UiKitPage).mount('#app')
