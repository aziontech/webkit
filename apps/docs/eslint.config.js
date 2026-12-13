import azionUiPlugin from '@aziontech/ui/eslint-plugin'

import eslintConfig from '../../eslint.config.js'

const APP_FILES = ['src/**/*.{js,ts,vue}', 'plugins/**/*.{js,ts}', 'vite.config.ts']

export const PENDING_VISUAL_REVIEW = {
  'azion-ui/no-style-override': [
    'src/app.vue',
    'src/components/component-grid.vue',
    'src/components/direction-toggle.vue',
    'src/components/do-dont.vue',
    'src/components/docs-shell.vue',
    'src/components/english-only.vue',
    'src/components/example-card.vue',
    'src/components/foundation-demo.vue',
    'src/components/header-nav.vue',
    'src/components/header-settings.vue',
    'src/components/icons-view.vue',
    'src/components/markdown-parts.vue',
    'src/components/search-command.vue',
    'src/components/table-of-contents.vue',
    'src/components/tokens/palette-strips.vue',
    'src/components/tokens/token-table.vue',
    'src/pages/ai-page.vue',
    'src/pages/assets-page.vue',
    'src/pages/brand-logo-page.vue',
    'src/pages/home-page.vue'
  ],
  'azion-ui/no-unowned-element': [
    'src/components/category-jump.vue',
    'src/components/side-nav.vue',
    'src/components/table-of-contents.vue'
  ],
  'azion-ui/require-tag-severity': ['src/components/tokens/token-table.vue']
}

export default [
  ...eslintConfig,
  ...azionUiPlugin.configs.strict.map((config) => ({ ...config, files: APP_FILES })),
  ...Object.entries(PENDING_VISUAL_REVIEW).map(([rule, files]) => ({
    files,
    rules: { [rule]: 'off' }
  })),
  { ignores: ['dist/**', '.build/**'] }
]
