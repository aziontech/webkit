import assert from 'node:assert/strict'
import test from 'node:test'

import {
  analyzeScope,
  freshestBase,
  hasScopeWideTrailer,
  ownerOf,
  ownersOf,
  sizeLimitChanges
} from '../../scripts/check-change-scope.mjs'
import { classifyPaths, isDerived, isRatchet } from '../../scripts/lib/derived-paths.mjs'

const componentRoots = new Map([
  ['dialog', 'dialog'],
  ['dialog-header', 'dialog'],
  ['button', 'button'],
  ['chip', 'chip']
])
const blockIds = new Set([
  'account/account-billing',
  'account/account-activity-history',
  'view/view-table'
])
const options = { componentRoots, blockIds }

test('generated outputs are derived', () => {
  for (const path of [
    'packages/ui/catalog.json',
    'packages/ui/catalog/blocks/view/view-table.json',
    'packages/ui/catalog/demos.json',
    'packages/ui/llms/llms.txt',
    'packages/ui/llms/llms-full.txt',
    'packages/ui/llms/components/button.md',
    'apps/demos/src/blocks/view-table.vue',
    'apps/demos/azion-ui.blocks.json',
    'apps/demos/src/azion-ui.sources.css',
    'packages/ui/scripts/authoring-baseline.json',
    'packages/ui/scripts/api-snapshot.json',
    'packages/ui/docs/reviews/size-budgets-v6.md',
    'contributing/docs/DECISIONS.md',
    'ROADMAP.md',
    'packages/ui/src/utils/lib/generative-validate.d.ts'
  ]) {
    assert.ok(isDerived(path), path)
  }
})

test('hand-written source is not derived', () => {
  for (const path of [
    'packages/ui/src/components/action/button/button.vue',
    'packages/ui/package.json',
    'packages/ui/.size-limit.json',
    'packages/ui/scripts/check-assertions.mjs',
    'packages/ui/scripts/spec-coverage-exempt.json',
    'packages/ui/src/cli/page.d.ts',
    'packages/ui/src/locales/en/alert.ts',
    'apps/demos/src/pages/home.vue',
    'apps/demos/flows.json',
    '.specs/button.md',
    '.specs/table/parts.md'
  ]) {
    assert.equal(isDerived(path), false, path)
  }
})

test('size budgets and exact counts are ratchets', () => {
  assert.ok(isRatchet('packages/ui/.size-limit.json'))
  assert.ok(isRatchet('packages/ui/scripts/check-assertions.mjs'))
  assert.ok(isRatchet('apps/visual/keyboard-baseline.json'))
  assert.equal(isRatchet('packages/ui/src/components/action/button/button.vue'), false)
})

test('classifyPaths splits derived, ratchet and source', () => {
  const result = classifyPaths([
    'packages/ui/catalog.json',
    'packages/ui/.size-limit.json',
    'packages/ui/src/components/action/button/button.vue'
  ])
  assert.deepEqual(
    result.derived.map((d) => d.path),
    ['packages/ui/catalog.json']
  )
  assert.equal(result.derived[0].regenerate, 'pnpm --filter @aziontech/ui build:catalog')
  assert.deepEqual(
    result.ratchet.map((r) => r.path),
    ['packages/ui/.size-limit.json']
  )
  assert.deepEqual(result.source, ['packages/ui/src/components/action/button/button.vue'])
})

test('every file of one component maps to that component', () => {
  for (const path of [
    'packages/ui/src/components/overlay/dialog/dialog.vue',
    'packages/ui/src/components/overlay/dialog/dialog-header/dialog-header.vue',
    '.specs/dialog.md',
    '.specs/dialog/parts.md',
    '.specs/dialog-header.md',
    'packages/ui/examples/dialog/default.vue',
    'apps/visual/baselines/examples/dialog/default--light-1280.png',
    'packages/ui/messages/en/dialog.json',
    'packages/ui/src/locales/pt-BR/dialog.ts'
  ]) {
    assert.equal(ownerOf(path, options), 'component:dialog', path)
  }
})

test('every file of one block maps to that block', () => {
  for (const path of [
    'packages/ui/blocks/account/account-activity-history/account-activity-history.vue',
    'packages/ui/blocks/account/account-activity-history/variants/empty.vue',
    'apps/visual/baselines/blocks/account/account-activity-history/default--light-1280.png',
    'packages/ui/src/test/blocks/account/account-activity-history.test.ts',
    'packages/ui/src/test/blocks/account/account-activity-history-layout.test.ts'
  ]) {
    assert.equal(ownerOf(path, options), 'block:account/account-activity-history', path)
  }
})

test('shared files have no owner', () => {
  for (const path of [
    'packages/ui/package.json',
    '.specs/_template.md',
    'packages/ui/src/test/blocks/account.test.ts',
    'packages/ui/src/locales/en.ts'
  ]) {
    assert.equal(ownerOf(path, options), null, path)
  }
})

test('ownersOf groups paths by owner', () => {
  const owners = ownersOf(
    [
      'packages/ui/src/components/action/button/button.vue',
      'packages/ui/examples/button/default.vue',
      'packages/ui/blocks/view/view-table/view-table.vue',
      'packages/ui/package.json'
    ],
    options
  )
  assert.deepEqual([...owners.keys()].sort(), ['block:view/view-table', 'component:button'])
  assert.equal(owners.get('component:button').length, 2)
})

test('the Scope-wide trailer needs a reason', () => {
  assert.equal(
    hasScopeWideTrailer(['fix(ui): one\n\nScope-wide: rename across lists']),
    'rename across lists'
  )
  assert.equal(
    hasScopeWideTrailer(['fix(ui): one', 'feat(ui): two\n\nScope-wide: token sweep\n']),
    'token sweep'
  )
  assert.equal(hasScopeWideTrailer(['fix(ui): one\n\nScope-wide:   \n']), null)
  assert.equal(hasScopeWideTrailer(['fix(ui): mention Scope-wide: inline']), null)
  assert.equal(hasScopeWideTrailer([]), null)
})

const sizeBase = JSON.stringify([
  { name: 'button', path: 'src/components/action/button/button.vue', limit: '2.5 KB' },
  { name: 'chip', path: 'src/components/input/chip/chip.vue', limit: '3 KB' }
])

test('a size entry for a component the branch adds is not a ratchet change', () => {
  const head = JSON.stringify([
    ...JSON.parse(sizeBase),
    { name: 'rating', path: 'src/components/input/rating/rating.vue', limit: '4 KB' }
  ])
  assert.deepEqual(
    sizeLimitChanges(sizeBase, head, { addedComponents: new Set(['component:rating']) }),
    []
  )
})

test('raising, adding for an old component or removing a size entry is a ratchet change', () => {
  const head = JSON.stringify([
    { name: 'button', path: 'src/components/action/button/button.vue', limit: '2.6 KB' },
    { name: 'dialog', path: 'src/components/overlay/dialog/dialog.vue', limit: '9 KB' }
  ])
  assert.deepEqual(sizeLimitChanges(sizeBase, head, { addedComponents: new Set() }), [
    { name: 'button', change: 'changed', from: '2.5 KB', to: '2.6 KB' },
    { name: 'chip', change: 'removed' },
    { name: 'dialog', change: 'added' }
  ])
})

test('one component with its own size entry passes clean', () => {
  const result = analyzeScope({
    changed: [
      'packages/ui/src/components/input/rating/rating.vue',
      'packages/ui/src/components/input/rating/rating.test.ts',
      '.specs/rating.md',
      'packages/ui/examples/rating/default.vue',
      'packages/ui/.size-limit.json',
      'packages/ui/package.json'
    ],
    addedComponents: new Set(['component:rating']),
    sizeLimit: {
      base: sizeBase,
      head: JSON.stringify([
        ...JSON.parse(sizeBase),
        { name: 'rating', path: 'src/components/input/rating/rating.vue', limit: '4 KB' }
      ])
    },
    ...options
  })
  assert.equal(result.warnings, 0)
  assert.deepEqual(result.owners, ['component:rating'])
})

test('derived files, ratchets and a spread each warn', () => {
  const result = analyzeScope({
    changed: [
      'packages/ui/catalog.json',
      'packages/ui/catalog/blocks/new.json',
      'packages/ui/scripts/check-assertions.mjs',
      'packages/ui/src/components/action/button/button.vue',
      'packages/ui/src/components/input/chip/chip.vue'
    ],
    added: ['packages/ui/catalog/blocks/new.json'],
    ...options
  })
  assert.equal(result.derived.length, 2)
  assert.equal(result.derived.find((d) => d.path.endsWith('new.json')).added, true)
  assert.equal(result.ratchet.length, 1)
  assert.equal(result.spread, true)
  assert.equal(result.warnings, 4)
})

test('a Scope-wide trailer silences the spread warning only', () => {
  const result = analyzeScope({
    changed: [
      'packages/ui/catalog.json',
      'packages/ui/src/components/action/button/button.vue',
      'packages/ui/src/components/input/chip/chip.vue'
    ],
    messages: ['refactor(ui): rename\n\nScope-wide: one rename across components'],
    ...options
  })
  assert.equal(result.spread, false)
  assert.equal(result.scopeWide, 'one rename across components')
  assert.equal(result.warnings, 1)
})

test('freshestBase moves to a local base that is ahead of a stale origin ref', () => {
  const base = { ref: 'origin/feat/webkit-ai-ready', commit: 'old' }
  const ahead = freshestBase(base, {
    localRef: 'refs/heads/feat/webkit-ai-ready',
    mergeBaseOf: () => 'new',
    isAncestor: (a, b) => a === 'old' && b === 'new'
  })
  assert.equal(ahead.commit, 'new')
  assert.equal(ahead.ref, 'origin/feat/webkit-ai-ready')
  const behind = freshestBase(base, {
    localRef: 'refs/heads/feat/webkit-ai-ready',
    mergeBaseOf: () => 'older',
    isAncestor: () => false
  })
  assert.equal(behind.commit, 'old')
  assert.equal(freshestBase(base, { localRef: null }).commit, 'old')
})
