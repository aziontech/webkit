import typescriptParser from '@typescript-eslint/parser'
import vue from 'eslint-plugin-vue'
import vuejsAccessibility from 'eslint-plugin-vuejs-accessibility'
import vueParser from 'vue-eslint-parser'

import { blockCopyConfig } from './scripts/eslint/block-copy-config.js'
import azionUi from './src/eslint-plugin/index.js'

const UNBREAKABLE_LINE = [
  '^\\s*(d|points)="',
  '^\\s*["\'][^\\s"\']+ ?["\'](,| \\+)?$',
  '^\\s*[^\\s]+$'
].join('|')

const isComponentTag = (node) => node?.type === 'VElement' && /^[A-Z]|\./.test(node.rawName)

const elementOf = (node) => {
  let current = node
  while (current && current.type !== 'VElement') current = current.parent
  return current
}

const SCOPE = {
  'media-has-caption': (element) => element?.rawName !== 'audio'
}

const onNativeElements = (rule, inScope = () => true) => ({
  ...rule,
  create(context) {
    const report = (descriptor) => {
      const element = elementOf(descriptor.node)
      if (isComponentTag(element) || !inScope(element)) return
      context.report(descriptor)
    }
    return rule.create(Object.create(context, { report: { value: report } }))
  }
})

const accessibility = {
  ...vuejsAccessibility,
  rules: Object.fromEntries(
    Object.entries(vuejsAccessibility.rules).map(([name, rule]) => [
      name,
      onNativeElements(rule, SCOPE[name])
    ])
  )
}

const ACCESSIBILITY_RULES = Object.fromEntries(
  Object.entries(vuejsAccessibility.rules)
    .filter(([, rule]) => !rule.meta.deprecated)
    .map(([name]) => [`vuejs-accessibility/${name}`, 'error'])
)

const DRAWN_TO_SCALE = [
  'src/components/content/console-mockup/**',
  'src/components/content/browser-frame/**',
  'src/components/data/flow-diagram/**',
  'src/components/marketing/diagram/**',
  'src/components/marketing/logo-wall/**',
  'src/components/chart/spark-chart/**',
  'src/components/content/payment-brand/**',
  'src/components/content/third-party-logo/**',
  'src/components/content/pricing-card/**',
  'src/components/input/date-picker/parts/date-picker-grid.vue',
  'src/components/input/checkbox/checkbox.vue',
  'src/components/input/radio-group/radio-group-item/radio-group-item.vue',
  'src/components/input/switch/switch.vue',
  'src/components/navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue',
  'blocks/account/account-onboarding-form/parts/organization-preview.vue'
]

export default [
  {
    ignores: ['**/*.test.*', 'src/test/**', '**/*.d.ts', 'types/**']
  },
  {
    files: ['**/*.{js,mjs,ts,vue}'],
    linterOptions: { reportUnusedDisableDirectives: 'off', noInlineConfig: true },
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: typescriptParser, ecmaVersion: 'latest', sourceType: 'module' }
    }
  },
  {
    files: ['**/*.{js,mjs,ts,vue}'],
    ignores: ['src/assets/**', 'src/svg/**', '**/*-data.ts', '**/map-chart-countries.ts'],
    rules: {
      'max-len': [
        'error',
        { code: 200, ignoreUrls: true, ignoreRegExpLiterals: true, ignorePattern: UNBREAKABLE_LINE }
      ]
    }
  },
  {
    files: ['**/*.vue'],
    plugins: { vue, 'vuejs-accessibility': accessibility },
    rules: {
      ...ACCESSIBILITY_RULES,
      'vue/no-undef-components': 'error',
      'vuejs-accessibility/label-has-for': ['error', { required: { some: ['nesting', 'id'] } }],
      'vuejs-accessibility/no-redundant-roles': ['error', { ul: ['list'], ol: ['list'] }]
    }
  },
  {
    files: [
      'src/components/**/*.{js,ts,vue}',
      'blocks/**/*.{js,ts,vue}',
      'examples/**/*.{js,ts,vue}'
    ],
    plugins: { 'azion-ui': azionUi },
    rules: {
      'azion-ui/no-unowned-element': ['error', { owners: true }],
      'azion-ui/no-hardcoded-motion': 'error',
      'azion-ui/prefer-hint': 'error',
      'azion-ui/require-input-group-field': 'error'
    }
  },
  {
    files: [
      'src/components/**/*.{js,ts,vue}',
      'blocks/**/*.{js,ts,vue}',
      'examples/**/*.{js,ts,vue}'
    ],
    ignores: DRAWN_TO_SCALE,
    plugins: { 'azion-ui': azionUi },
    rules: { 'azion-ui/consistent-box-scale': 'error' }
  },
  blockCopyConfig('blocks')
]
