import skipFormatting from 'eslint-config-prettier'
import sonarjs from 'eslint-plugin-sonarjs'
import vue from 'eslint-plugin-vue'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

import architecture from './eslint/architecture.js'

// Зачем каждое правило — docs/design/0007-eslint.md.
export default defineConfig(
  globalIgnores(['dist', 'coverage']),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  tseslint.configs.strict,
  vue.configs['flat/recommended-error'],
  architecture,
  {
    name: 'code',
    files: ['**/*.{js,ts,vue}'],
    plugins: { sonarjs },
    rules: {
      eqeqeq: 'error',
      'no-console': 'error',
      'no-undef': 'off', // Это проверяет TypeScript.
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      'sonarjs/cognitive-complexity': ['error', 10],
      'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
      '@typescript-eslint/max-params': ['error', { max: 3 }],
      'max-nested-callbacks': ['error', 3],
    },
  },
  {
    name: 'code/types',
    files: ['**/*.{ts,vue}'],
    languageOptions: {
      parserOptions: { projectService: true, extraFileExtensions: ['.vue'] },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
  {
    name: 'vue',
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
    rules: {
      'max-lines': 'off', // У каждого блока свой лимит.
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/max-lines-per-block': [
        'error',
        { script: 150, template: 120, style: 200, skipBlankLines: true },
      ],
      'vue/max-props': ['error', { maxProps: 8 }],
      'vue/max-template-depth': ['error', { maxDepth: 8 }],
      'vue/multi-word-component-names': ['error', { ignores: ['App'] }],
      'vue/no-undef-components': ['error', { ignorePatterns: ['RouterLink', 'RouterView'] }],
      'vue/no-v-html': 'error',
      'vue/require-default-prop': 'off', // `?` в типе уже говорит, что значения может не быть.
    },
  },
  {
    name: 'tests',
    files: ['**/*.test.ts'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off', 'max-nested-callbacks': 'off' },
  },
  skipFormatting,
)
