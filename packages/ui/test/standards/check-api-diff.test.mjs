import assert from 'node:assert/strict'
import test from 'node:test'

import {
  addedLines,
  diffSurface,
  evaluate,
  formatTable,
  isBreakingTitle,
  isFixTitle,
  mentionsComponent,
  specVersion,
  surfaceFromCatalog
} from '../../scripts/check-api-diff.mjs'
import { baseCandidates, releaseBaseOpen } from '../../scripts/lib/base-ref.mjs'

const none = { components: {}, removed: {}, props: {}, blocks: {} }

const prop = (name, type, def, required = 'false', doc = '') => ({
  name,
  type,
  default: def,
  required,
  doc
})

const catalog = (entry, extra = {}) => ({
  imports: {
    badge: {
      kind: 'component',
      props: [prop('kind', "'neutral' | 'danger'", "'neutral'"), prop('label', 'string', "''")],
      events: [{ name: 'remove', payload: '(event: MouseEvent, label: string)', notes: '' }],
      slots: [{ name: 'default', scope: '—', notes: '' }],
      models: [],
      ...entry
    },
    ...extra
  }
})

const ctx = (overrides = {}) => ({
  prTitle: 'feat(ui): badge',
  migrations: none,
  migrationLines: [],
  parents: {},
  specOf: { badge: ['badge'] },
  baseSpecVersions: { badge: 1 },
  headSpecVersions: { badge: 2 },
  ...overrides
})

const diff = (before, after) =>
  diffSurface(surfaceFromCatalog(catalog(before)), surfaceFromCatalog(catalog(after)))

test('a removed event is breaking and fails without "!" in the PR title', () => {
  const changes = diff({}, { events: [] })
  assert.deepEqual(
    changes.map((c) => [c.area, c.name, c.kind, c.breaking]),
    [['event', 'remove', 'removed', true]]
  )
  const failures = evaluate(changes, ctx({ migrationLines: ['- `Badge` drops `remove`.'] }))
  assert.equal(failures.length, 1)
  assert.match(failures[0], /no "!" before the colon/)
})

test('a changed default is breaking and fails without a migration', () => {
  const changes = diff(
    {},
    { props: [prop('kind', "'neutral' | 'danger'", "'danger'"), prop('label', 'string', "''")] }
  )
  assert.deepEqual(
    changes.map((c) => [c.name, c.kind, c.breaking, c.detail]),
    [['kind', 'default changed', true, "'neutral' → 'danger'"]]
  )
  const failures = evaluate(changes, ctx({ prTitle: 'feat(ui)!: badge defaults to danger' }))
  assert.equal(failures.length, 1)
  assert.match(failures[0], /badge: prop kind default changed has no migration/)
})

test('an added optional prop is non-breaking but requires a spec_version bump', () => {
  const after = {
    props: [...catalog({}).imports.badge.props, prop('size', "'small' | 'medium'", "'medium'")]
  }
  const changes = diff({}, after)
  assert.deepEqual(
    changes.map((c) => [c.name, c.kind, c.breaking]),
    [['size', 'added', false]]
  )
  const stale = evaluate(changes, ctx({ headSpecVersions: { badge: 1 } }))
  assert.equal(stale.length, 1)
  assert.match(stale[0], /\.specs\/badge\.md: 1 API change\(s\) but spec_version is still 1/)
  assert.deepEqual(evaluate(changes, ctx()), [])
})

test('a new spec (absent at base) needs no spec_version bump', () => {
  const changes = diffSurface(surfaceFromCatalog({ imports: {} }), surfaceFromCatalog(catalog({})))
  assert.deepEqual(
    changes.map((c) => [c.area, c.kind]),
    [['export', 'added']]
  )
  assert.deepEqual(evaluate(changes, ctx({ baseSpecVersions: {} })), [])
})

test('"!" in the title plus a migration covers a breaking change', () => {
  const changes = diff({}, { events: [], slots: [{ name: 'default', scope: '{ label: string }' }] })
  assert.deepEqual(
    changes.map((c) => [c.area, c.kind]),
    [
      ['event', 'removed'],
      ['slot', 'scope changed']
    ]
  )
  const docOnly = ctx({
    prTitle: 'feat(ui)!: badge drops remove',
    migrationLines: ['- `Badge`: listen to the close button instead of `remove`.']
  })
  assert.deepEqual(evaluate(changes, docOnly), [])
})

test('a codemod entry covers a removed prop and a narrowed value', () => {
  const changes = diff(
    {},
    { props: [prop('kind', "'neutral'", "'neutral'"), prop('text', 'string', "''")] }
  )
  assert.deepEqual(
    changes.map((c) => [c.name, c.kind]),
    [
      ['kind', 'type narrowed'],
      ['label', 'removed'],
      ['text', 'added']
    ]
  )
  const migrations = {
    ...none,
    props: { badge: { label: 'text', kind: { to: 'kind', values: { danger: 'neutral' } } } }
  }
  assert.deepEqual(evaluate(changes, ctx({ prTitle: 'feat!: badge text', migrations })), [])
})

test('optional → required and an added required prop are breaking; widening is not', () => {
  const changes = diff(
    {},
    {
      props: [
        prop('kind', "'neutral' | 'danger' | 'info'", "'neutral'"),
        prop('label', 'string', "''", 'true'),
        prop('href', 'string', '—', 'true')
      ]
    }
  )
  assert.deepEqual(
    changes.map((c) => [c.name, c.kind, c.breaking]),
    [
      ['kind', 'type widened', false],
      ['label', 'optional → required', true],
      ['href', 'added required', true]
    ]
  )
})

test('models and sub-components are diffed; model props stay out of the prop diff', () => {
  const modelProp = prop('open', 'boolean', 'false', 'false', 'Two-way value (`v-model:open`).')
  const changes = diff(
    {
      models: ['open'],
      props: [...catalog({}).imports.badge.props, modelProp],
      subcomponents: ['@aziontech/ui/badge-icon']
    },
    { models: [], subcomponents: [] }
  )
  assert.deepEqual(
    changes.map((c) => [c.area, c.name, c.kind]),
    [
      ['sub-component', '@aziontech/ui/badge-icon', 'removed'],
      ['model', 'open', 'removed']
    ]
  )
})

test('a base catalog without models never reports model changes', () => {
  const base = surfaceFromCatalog({ imports: { badge: { kind: 'component' } } })
  const head = surfaceFromCatalog({
    imports: { badge: { kind: 'component', models: ['modelValue'] } }
  })
  assert.deepEqual(diffSurface(base, head), [])
})

test('the breaking marker is "!" right before the colon', () => {
  assert.equal(isBreakingTitle('feat(ui)!: drop remove'), true)
  assert.equal(isBreakingTitle('fix!: x'), true)
  assert.equal(isBreakingTitle('feat(ui): drop remove!'), false)
  assert.equal(isBreakingTitle(''), false)
})

test('a migration mention must be a new line naming the component', () => {
  const lines = addedLines('# v6\n- `Badge` drops remove\n- `Tag` stays\n', '# v6\n- `Tag` stays\n')
  assert.deepEqual(lines, ['- `Badge` drops remove'])
  assert.equal(mentionsComponent(lines, 'badge'), true)
  assert.equal(mentionsComponent(lines, 'tag'), false)
  assert.equal(mentionsComponent(['import from @aziontech/ui/badge-icon'], 'badge'), false)
})

test('specVersion reads the frontmatter only', () => {
  assert.equal(specVersion('---\nname: badge\nspec_version: 3\n---\nspec_version: 9\n'), 3)
  assert.equal(specVersion('no frontmatter'), undefined)
})

test('formatTable prints one row per change', () => {
  const table = formatTable(diff({}, { events: [] }))
  assert.match(table, /\| badge \| event \| remove \| removed \| \*\*breaking\*\* \|/)
  assert.equal(formatTable([]), 'No public API change.')
})

test('the base ref comes from GITHUB_BASE_REF, then the open release branch, then main', () => {
  const open = () => true
  const merged = () => false
  assert.deepEqual(baseCandidates({ env: { GITHUB_BASE_REF: 'main' }, releaseOpen: open }), [
    'origin/main',
    'main',
    'origin/feat/webkit-ai-ready',
    'origin/main'
  ])
  assert.deepEqual(baseCandidates({ env: {}, releaseOpen: open }), [
    'origin/feat/webkit-ai-ready',
    'origin/main'
  ])
  assert.deepEqual(baseCandidates({ env: {}, releaseOpen: merged }), ['origin/main'])
  assert.deepEqual(baseCandidates({ against: 'v5.0.0', env: { GITHUB_BASE_REF: 'main' } }), [
    'v5.0.0'
  ])
})

test('the release branch stops being a base once main holds it', () => {
  const exists = () => true
  assert.equal(releaseBaseOpen({ exists, merged: () => false }), true)
  assert.equal(releaseBaseOpen({ exists, merged: () => true }), false)
  assert.equal(releaseBaseOpen({ exists: () => false, merged: () => false }), false)
})

test('a prop and its update event moved into defineModel are not a change', () => {
  const base = surfaceFromCatalog(
    catalog({
      props: [prop('modelValue', 'string', "''"), prop('label', 'string', "''")],
      events: [{ name: 'update:modelValue', payload: 'string', notes: '' }],
      models: []
    })
  )
  const head = surfaceFromCatalog(
    catalog({ props: [prop('label', 'string', "''")], events: [], models: ['modelValue'] })
  )
  assert.deepEqual(diffSurface(base, head), [])
})

test('a prop removed without becoming a model is still breaking', () => {
  const base = surfaceFromCatalog(catalog({ props: [prop('modelValue', 'string', "''")] }))
  const head = surfaceFromCatalog(catalog({ props: [], models: [] }))
  const [c] = diffSurface(base, head)
  assert.equal(c.kind, 'removed')
  assert.equal(c.breaking, true)
})

test('a union escaped for a Markdown table is the same type as the plain one', () => {
  const changes = diff(
    {
      props: [prop('kind', "'neutral' \\ | 'danger'", "'neutral'"), prop('label', 'string', "''")],
      slots: [{ name: 'default', scope: '{ tab: string \\| null }', notes: '' }]
    },
    {
      props: [prop('kind', "'neutral' | 'danger'", "'neutral'"), prop('label', 'string', "''")],
      slots: [{ name: 'default', scope: '{ tab: string | null }', notes: '' }]
    }
  )
  assert.deepEqual(changes, [])
})

test('diffSurface ignores a type that only gained or lost Markdown backticks', () => {
  const before = catalog({
    props: [prop('variant', "ProgressVariant` (`'rounded' | 'flat'`)", "'flat'")]
  })
  const after = catalog({
    props: [prop('variant', "`ProgressVariant` (`'rounded' | 'flat'`)", "'flat'")]
  })
  assert.deepEqual(diffSurface(surfaceFromCatalog(before), surfaceFromCatalog(after)), [])
})

test('a preview part may change its API without "!" or a migration', () => {
  const changes = diff({ stability: 'preview' }, { stability: 'preview', events: [] })
  assert.deepEqual(
    changes.map((c) => [c.area, c.name, c.kind, c.breaking, c.preview]),
    [['event', 'remove', 'removed', false, true]]
  )
  assert.deepEqual(evaluate(changes, ctx()), [])
  assert.match(formatTable(changes), /preview \(exempt\)/)
})

test('a removed preview export is not breaking', () => {
  const base = surfaceFromCatalog(catalog({ stability: 'preview' }))
  const head = { exports: [], components: {} }
  const changes = diffSurface(base, head)
  assert.deepEqual(
    changes.map((c) => [c.area, c.kind, c.breaking]),
    [['export', 'removed', false]]
  )
  assert.deepEqual(evaluate(changes, ctx()), [])
})

test('promoting preview to GA is allowed and keeps the change of that PR exempt', () => {
  const changes = diff({ stability: 'preview' }, { events: [] })
  assert.deepEqual(
    changes.map((c) => [c.area, c.kind, c.breaking]),
    [
      ['event', 'removed', false],
      ['stability', 'promoted to GA', false]
    ]
  )
  assert.deepEqual(evaluate(changes, ctx()), [])
})

test('a promotion alone needs no spec_version bump', () => {
  const changes = diff({ stability: 'preview' }, {})
  assert.deepEqual(evaluate(changes, ctx({ headSpecVersions: { badge: 1 } })), [])
})

test('demoting GA to preview fails, and a GA part stays breaking', () => {
  const changes = diff({}, { stability: 'preview', events: [] })
  assert.deepEqual(
    changes.map((c) => [c.area, c.kind, c.breaking]),
    [
      ['event', 'removed', true],
      ['stability', 'demoted to preview', false]
    ]
  )
  const failures = evaluate(
    changes,
    ctx({ prTitle: 'feat(ui)!: badge', migrationLines: ['`Badge`'] })
  )
  assert.equal(failures.length, 1)
  assert.match(failures[0], /GA → preview is not allowed/)
})

test('demoting a part that was never in a published release is allowed', () => {
  const changes = diff({}, { stability: 'preview' })
  const unreleased = evaluate(changes, ctx({ releasedExports: new Set(['button']) }))
  assert.deepEqual(unreleased, [])
  const released = evaluate(changes, ctx({ releasedExports: new Set(['badge']) }))
  assert.match(released[0], /GA → preview is not allowed/)
})

test('a part the base catalog never documented reports no prop, event or slot change', () => {
  const base = surfaceFromCatalog({ imports: { 'badge-item': { kind: 'component' } } })
  const head = surfaceFromCatalog({
    imports: {
      'badge-item': {
        kind: 'component',
        props: [prop('value', 'string', '—', 'true')],
        events: [{ name: 'select', payload: '(event: MouseEvent)', notes: '' }],
        slots: [{ name: 'default', scope: '—', notes: '' }]
      }
    }
  })
  assert.deepEqual(diffSurface(base, head), [])
})

const addedSize = () =>
  diff({}, { props: [...catalog({}).imports.badge.props, prop('size', "'small'", "'small'")] })

test('a fix that adds a prop fails and lists the change', () => {
  const failures = evaluate(addedSize(), ctx({ prTitle: 'fix(ui): badge size' }))
  assert.equal(failures.length, 1)
  assert.match(failures[0], /^1 public API change\(s\) in a fix: a fix ships as a patch/)
  assert.match(failures[0], /Retitle the PR feat\(ui\): … \(minor\), or feat\(ui\)!: …/)
  assert.match(failures[0], /badge: prop size added/)
})

test('a fix with no public API change passes', () => {
  assert.deepEqual(evaluate([], ctx({ prTitle: 'fix(ui): badge focus ring' })), [])
})

test('a feat that adds a prop passes', () => {
  assert.deepEqual(evaluate(addedSize(), ctx({ prTitle: 'feat(ui): badge size' })), [])
})

test('a fix with a breaking change still asks for "!"', () => {
  const failures = evaluate(
    diff({}, { events: [] }),
    ctx({ prTitle: 'fix(ui): badge', migrationLines: ['- `Badge` drops `remove`.'] })
  )
  assert.equal(failures.length, 1)
  assert.match(failures[0], /no "!" before the colon/)
})

test('a preview API change under a fix title fails: it ships in a minor', () => {
  const changes = diff({ stability: 'preview' }, { stability: 'preview', events: [] })
  const failures = evaluate(changes, ctx({ prTitle: 'fix: badge' }))
  assert.equal(failures.length, 1)
  assert.match(failures[0], /badge: event remove removed \(preview\)/)
})

test('a promotion to GA alone is not an API change in a fix', () => {
  const changes = diff({ stability: 'preview' }, {})
  assert.deepEqual(evaluate(changes, ctx({ prTitle: 'fix(ui): badge' })), [])
})

test('the fix type is read from the PR title', () => {
  assert.equal(isFixTitle('fix(ui): x'), true)
  assert.equal(isFixTitle('fix: x'), true)
  assert.equal(isFixTitle('fix(ui)!: x'), false)
  assert.equal(isFixTitle('feat(ui): fix x'), false)
  assert.equal(isFixTitle(''), false)
})
