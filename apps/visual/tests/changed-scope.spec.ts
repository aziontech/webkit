import { expect, test } from '@playwright/test'

import { changedScope, importGraph } from '../scripts/changed-scope.mjs'

const graph = importGraph()
const scope = (...files: string[]) => changedScope(files, undefined, graph)

test('changed scope: a theme, docs shell or lockfile change probes everything', () => {
  for (const file of [
    'packages/theme/src/tokens/semantic/colors.js',
    'apps/docs/src/app.vue',
    'pnpm-lock.yaml',
    'packages/ui/src/styles/all.css',
    'apps/visual/tests/audit-probe.ts'
  ])
    expect(scope(file), file).toMatchObject({ all: true, reason: file })
})

test('changed scope: a component change reaches its examples and the blocks that import it', () => {
  const result = scope('packages/ui/src/components/feedback/toast/presets/transitions.ts')
  expect(result.all).toBe(false)
  expect(result.examples).toContain('toast')
  expect(result.examples).not.toContain('button')
  expect(result.blocks.length).toBeGreaterThan(0)
})

test('changed scope: a shared composable reaches every component that imports it', () => {
  const result = scope('packages/ui/src/composables/use-direction/use-direction.ts')
  expect(result.examples.length).toBeGreaterThan(50)
})

test('changed scope: an example or a block file probes only itself', () => {
  expect(scope('packages/ui/examples/data-table/virtual-rows.vue')).toEqual({
    all: false,
    examples: ['data-table'],
    blocks: []
  })
  expect(scope('packages/ui/blocks/account/account-activity-history/sample.ts')).toEqual({
    all: false,
    examples: [],
    blocks: ['account/account-activity-history']
  })
})

test('changed scope: a new or changed example image compares its component', () => {
  expect(
    scope(
      'apps/visual/baselines/examples/button/outline--light-1280.png',
      'apps/visual/baselines/states/select/default-open--dark.png'
    )
  ).toEqual({ all: false, examples: ['button', 'select'], blocks: [] })
})

test('changed scope: specs, docs and the images of blocks and demos probe nothing', () => {
  expect(
    scope('ROADMAP.md', '.specs/button.md', 'apps/visual/baselines/blocks/view/x.png')
  ).toEqual({ all: false, examples: [], blocks: [] })
})
