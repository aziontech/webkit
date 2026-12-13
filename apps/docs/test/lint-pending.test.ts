import assert from 'node:assert/strict'
import { relative } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { ESLint } from 'eslint'

import { PENDING_VISUAL_REVIEW } from '../eslint.config.js'

const APP = fileURLToPath(new URL('..', import.meta.url))

const CEILING: Record<string, Record<string, number>> = {
  'azion-ui/no-style-override': {
    'src/app.vue': 1,
    'src/components/component-grid.vue': 1,
    'src/components/direction-toggle.vue': 1,
    'src/components/do-dont.vue': 2,
    'src/components/docs-shell.vue': 2,
    'src/components/english-only.vue': 1,
    'src/components/example-card.vue': 1,
    'src/components/foundation-demo.vue': 1,
    'src/components/header-nav.vue': 1,
    'src/components/header-settings.vue': 1,
    'src/components/icons-view.vue': 1,
    'src/components/markdown-parts.vue': 1,
    'src/components/search-command.vue': 1,
    'src/components/table-of-contents.vue': 1,
    'src/components/tokens/palette-strips.vue': 1,
    'src/components/tokens/token-table.vue': 8,
    'src/pages/ai-page.vue': 1,
    'src/pages/assets-page.vue': 2,
    'src/pages/brand-logo-page.vue': 2,
    'src/pages/home-page.vue': 1
  },
  'azion-ui/no-unowned-element': {
    'src/components/category-jump.vue': 1,
    'src/components/side-nav.vue': 1,
    'src/components/table-of-contents.vue': 1
  },
  'azion-ui/require-tag-severity': { 'src/components/tokens/token-table.vue': 1 }
}

test('the files parked off a pixel-moving lint rule only shrink: no new file, no new finding, no file left clean', async () => {
  for (const [rule, files] of Object.entries(PENDING_VISUAL_REVIEW)) {
    const ceiling = CEILING[rule] ?? {}
    for (const file of files) assert.ok(file in ceiling, `${file} is newly parked off ${rule}`)
    const eslint = new ESLint({ cwd: APP, overrideConfig: [{ files, rules: { [rule]: 'error' } }] })
    for (const result of await eslint.lintFiles(files)) {
      const file = relative(APP, result.filePath).split('\\').join('/')
      const count = result.messages.filter((message) => message.ruleId === rule).length
      assert.ok(count > 0, `${file} no longer breaks ${rule}: remove it from the list`)
      assert.ok(count <= (ceiling[file] ?? 0), `${file} breaks ${rule} ${count} times`)
    }
  }
})
