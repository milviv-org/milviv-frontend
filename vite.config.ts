import { fileURLToPath } from 'node:url'

import vue from '@vitejs/plugin-vue'
import icons from 'unplugin-icons/vite'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'DEV_')

  return {
    plugins: [
      vue(),
      // `~icons/lucide/plus` — компонент. В сборку попадают только импортированные иконки.
      icons({ compiler: 'vue3', defaultClass: 'mv-icon' }),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      proxy: {
        // Cookie сессии — SameSite=Strict, поэтому фронтенд и API обязаны жить на одном origin.
        // У бэкенда нет префикса /api: срезаем его и чиним путь refresh-cookie.
        '/api': {
          target: env.DEV_API_TARGET ?? 'http://localhost:8080',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          cookiePathRewrite: { '/auth': '/api/auth' },
        },
      },
    },
    build: { target: 'es2022' },
    test: {
      // Тесту компонента DOM включает первая строка файла: // @vitest-environment happy-dom
      environment: 'node',
      include: ['src/**/*.test.ts'],
      restoreMocks: true,
    },
  }
})
