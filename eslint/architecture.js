import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import boundaries from 'eslint-plugin-boundaries'
import { importX } from 'eslint-plugin-import-x'
import tseslint from 'typescript-eslint'

// Кому что можно импортировать. Таблица и причины — docs/design/0007-eslint.md.

const LAYERS = ['domain', 'application', 'infrastructure', 'ui']
const PURE_SHARED = ['kernel', 'text', 'http']
const UI_LIBRARIES = ['reka-ui', 'chart.js', 'vue-chartjs']
const TS_PROJECT = './tsconfig.app.json'

const from = (type) => ({ element: { type } })
const fromShared = (...parts) => ({ element: { type: 'shared', captured: { part: parts } } })

/** Слои того же контекста. */
const own = (...layers) => ({
  to: {
    element: {
      types: { anyOf: layers },
      captured: { context: '{{ from.element.captured.context }}' },
    },
  },
})
const shared = (...parts) => ({ to: { element: { type: 'shared', captured: { part: parts } } } })
const anyShared = { to: { element: { type: 'shared' } } }
const contextEntry = { to: { element: { type: 'context', fileInternalPath: 'index.ts' } } }
const npm = (...names) => ({ to: { module: { origin: 'external', source: names } } })
const anyNpm = { to: { module: { origin: 'external' } } }

// Действует последнее подходящее правило, поэтому исключения стоят в конце.
const policies = [
  { from: from('domain'), allow: [shared('kernel', 'text'), npm('valibot')] },
  { from: from('application'), allow: [own('domain'), shared('kernel')] },
  {
    from: from('infrastructure'),
    allow: [own('domain', 'application'), shared('kernel', 'http')],
  },
  {
    from: from('ui'),
    allow: [own('domain', 'application'), shared('kernel', 'text', 'ui', 'vue'), anyNpm],
  },
  { from: from('context'), allow: [own(...LAYERS), anyShared, anyNpm] },
  { from: from('app'), allow: [contextEntry, anyShared, anyNpm] },
  { from: fromShared(...PURE_SHARED), allow: shared(...PURE_SHARED) },
  { from: fromShared('ui', 'vue', 'design'), allow: [anyShared, anyNpm] },
  { disallow: npm(...UI_LIBRARIES) },
  { from: fromShared('ui'), allow: npm(...UI_LIBRARIES) },
]

const folder = (type, pattern, ...capture) => ({ type, pattern, capture, partialMatch: false })

export default {
  name: 'architecture',
  files: ['src/**/*.{ts,vue}'],
  ignores: ['**/*.test.ts'],
  plugins: { boundaries, 'import-x': importX },
  // Этим парсером no-cycle читает <script lang="ts"> в импортируемых .vue.
  languageOptions: { parserOptions: { parser: tseslint.parser } },
  settings: {
    'import/resolver': { typescript: { project: TS_PROJECT } },
    'import-x/resolver-next': [createTypeScriptImportResolver({ project: TS_PROJECT })],
    // Без этих двух настроек no-cycle не заглядывает в .vue.
    'import-x/parsers': { '@typescript-eslint/parser': ['.ts'], 'vue-eslint-parser': ['.vue'] },
    'import-x/extensions': ['.ts', '.vue'],
    'boundaries/legacy-templates': false,
    'boundaries/elements': [
      ...LAYERS.map((layer) => folder(layer, `src/contexts/*/${layer}`, 'context')),
      folder('context', 'src/contexts/*', 'context'),
      folder('shared', 'src/shared/*', 'part'),
      folder('app', 'src/app'),
    ],
  },
  rules: {
    'import-x/no-cycle': 'error',
    'boundaries/no-unknown-files': 'error',
    'boundaries/dependencies': ['error', { default: 'disallow', checkAllOrigins: true, policies }],
  },
}
