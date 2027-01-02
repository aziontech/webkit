import assert from 'node:assert/strict'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, posix, resolve } from 'node:path'
import test from 'node:test'

import { blockDrift, checksum } from '../../src/cli/blocks.js'
import { rewriteImports } from '../../src/cli/blocks/imports.js'
import { createStarter } from '../../src/cli/create.js'
import { resolveFlow } from '../../src/cli/demos.js'
import { resolveAzionUi } from '../../src/cli/source.js'
import { FLOW_ROUTES_INDEX } from '../../src/cli/flow-routes.js'
import { cleanup, cli, cliJson, PKG_ROOT } from './lib/cli-project.mjs'
import { typeErrors } from './lib/type-check.mjs'
import {
  installSharedBlocks,
  manifestOf,
  SHARED,
  sharedProject,
  shippedBlock
} from './lib/shared-blocks.mjs'

const DEMOS = resolve(PKG_ROOT, '../../apps/demos')
const VIEWS = 'src/views'
const FACTS = `${VIEWS}/view-owner-facts.vue`
const FORMAT = `${VIEWS}/view-owner.format.ts`

const views = (dir, at = VIEWS) => readdirSync(join(dir, at)).sort()
const text = (dir, path) => readFileSync(join(dir, path), 'utf8')
const strict = (dir) => blockDrift(dir, resolveAzionUi(dir), { strict: true })

function add(dir, ...args) {
  const run = cliJson(dir, 'add', ...args)
  assert.equal(run.code, 0, run.stderr + run.stdout)
  return run.json
}

function assertImportsResolve(dir) {
  for (const { files } of Object.values(manifestOf(dir).blocks)) {
    for (const file of files) {
      for (const [, spec] of text(dir, file.path).matchAll(/from '(\.[^']+)'/g)) {
        const target = join(dir, posix.join(dirname(file.path), spec))
        assert.ok(
          ['', '.ts', '.vue'].some((ext) => existsSync(target + ext)),
          `${file.path} imports ${spec}`
        )
      }
    }
  }
}

test('three blocks that share files hold one copy of each, in any order', () => {
  const orders = [
    ['view-alpha', 'view-beta', 'view-owner'],
    ['view-owner', 'view-beta', 'view-alpha']
  ]
  const apps = orders.map(() => sharedProject().dir)
  try {
    orders.forEach((ids, i) => ids.forEach((id) => add(apps[i], `view/${id}`)))
    const expected = [
      'view-alpha-bar.vue',
      'view-alpha.vue',
      'view-beta-bar.vue',
      'view-beta.vue',
      'view-owner.vue',
      ...SHARED
    ].sort()
    for (const dir of apps) {
      assert.deepEqual(views(dir), expected)
      assertImportsResolve(dir)
      assert.deepEqual(strict(dir), [])
      for (const id of ['view-alpha', 'view-beta', 'view-owner']) {
        const paths = manifestOf(dir).blocks[`view/${id}`].files.map((file) => file.path)
        for (const name of SHARED) assert.ok(paths.includes(`${VIEWS}/${name}`), `${id} ${name}`)
      }
    }
    assert.deepEqual(manifestOf(apps[0]), manifestOf(apps[1]))
  } finally {
    apps.forEach(cleanup)
  }
})

test('a block in another folder points at the copy the app has', () => {
  const { dir } = sharedProject()
  try {
    add(dir, 'view/view-owner', '--dest', 'src/a/Owner.vue')
    add(dir, 'view/view-alpha', '--dest', 'src/b')
    assert.deepEqual(views(dir, 'src/b'), ['view-alpha-bar.vue', 'view-alpha.vue'])
    assert.match(text(dir, 'src/b/view-alpha.vue'), /from '\.\.\/a\/Owner\.sample'/)
    assertImportsResolve(dir)
    assert.deepEqual(strict(dir), [])
  } finally {
    cleanup(dir)
  }
})

test('add says which files are shared, and --dry-run writes nothing', () => {
  const { dir } = sharedProject()
  try {
    add(dir, 'view/view-alpha')
    const dry = cliJson(dir, 'add', 'view/view-beta', '--dry-run')
    assert.deepEqual(dry.json.written, [])
    assert.ok(!existsSync(join(dir, VIEWS, 'view-beta.vue')))
    const run = cli(dir, 'add', 'view/view-beta')
    assert.match(run.stdout, /shared src\/views\/view-owner-facts\.vue .*view\/view-alpha/)
    assert.doesNotMatch(run.stdout, /wrote src\/views\/view-owner/)
  } finally {
    cleanup(dir)
  }
})

test('remove keeps a shared file until the last block that uses it goes', () => {
  const { dir } = sharedProject()
  try {
    for (const id of ['view-owner', 'view-alpha', 'view-beta']) add(dir, `view/${id}`)
    const owner = cliJson(dir, 'remove', 'view/view-owner')
    assert.deepEqual(owner.json.removed, [`${VIEWS}/view-owner.vue`])
    assert.equal(owner.json.shared.length, SHARED.length)
    assert.equal(manifestOf(dir).blocks['view/view-owner'], undefined)
    assertImportsResolve(dir)
    assert.deepEqual(strict(dir), [])

    const file = cli(dir, 'remove', FACTS)
    assert.equal(file.code, 1)
    assert.match(file.stderr, /shared by view\/view-alpha, view\/view-beta/)

    assert.match(cli(dir, 'remove', 'view-alpha').stdout, /kept .*view\/view-beta uses it too/)
    assert.equal(cli(dir, 'remove', 'view-beta').code, 0)
    assert.deepEqual(views(dir), [])
    assert.deepEqual(manifestOf(dir).blocks, {})
  } finally {
    cleanup(dir)
  }
})

test('an edited shared file is kept without --force, fails check --strict once, and --force restores it', () => {
  const { dir } = sharedProject()
  try {
    add(dir, 'view/view-alpha')
    writeFileSync(join(dir, FORMAT), `${text(dir, FORMAT)}export const mine = 1\n`)
    const second = add(dir, 'view/view-beta')
    assert.match(text(dir, FORMAT), /mine/)
    assert.ok(second.warnings.some((line) => line.includes(FORMAT) && /edited/.test(line)))
    const drift = strict(dir)
    assert.deepEqual(
      drift.map((finding) => finding.file),
      [FORMAT]
    )
    assert.equal(cli(dir, 'diff', 'view-alpha').code, 1)
    assert.equal(cli(dir, 'diff', 'view-beta').code, 1)
    add(dir, 'view/view-beta', '--force')
    assert.deepEqual(strict(dir), [])
    assert.equal(cli(dir, 'diff', 'view-alpha').code, 0)
  } finally {
    cleanup(dir)
  }
})

test('a shared file that changed upstream is updated for every block that uses it', () => {
  const { dir, ui } = sharedProject()
  try {
    add(dir, 'view/view-alpha')
    const owner = join(ui, 'blocks/view/view-owner')
    writeFileSync(join(owner, 'lib/extra.ts'), 'export const extra = 1\n')
    writeFileSync(
      join(owner, 'lib/format.ts'),
      "import { extra } from './extra'\n\nexport const format = (value: string) => value + extra\n"
    )
    assert.deepEqual(
      strict(dir).map((finding) => finding.file),
      [FORMAT]
    )
    const plan = add(dir, 'view/view-beta')
    assert.ok(plan.warnings.some((line) => /changed in this version/.test(line)))
    assert.deepEqual(strict(dir), [])
    assert.equal(cli(dir, 'remove', 'view-beta').code, 0)
    assert.ok(existsSync(join(dir, VIEWS, 'view-owner.extra.ts')))
    assertImportsResolve(dir)
  } finally {
    cleanup(dir)
  }
})

test('diff --rehash records a shared file for every block that uses it', () => {
  const { dir, ui } = sharedProject()
  try {
    add(dir, 'view/view-alpha')
    add(dir, 'view/view-beta')
    writeFileSync(
      join(ui, 'blocks/view/view-owner/lib/format.ts'),
      'export const format = (value: string) => value\n'
    )
    assert.equal(cli(dir, 'diff', FORMAT, '--rehash').code, 0)
    assert.deepEqual(blockDrift(dir, resolveAzionUi(dir)), [])
  } finally {
    cleanup(dir)
  }
})

test('add --variant after the primary keeps the files the block already uses', () => {
  const { dir } = sharedProject()
  try {
    add(dir, 'view/view-alpha')
    add(dir, 'view/view-beta')
    const plan = add(dir, 'view/view-beta', '--variant', 'Loading')
    assert.deepEqual(plan.written, [`${VIEWS}/view-beta-loading.vue`, 'azion-ui.blocks.json'])
    assert.deepEqual(strict(dir), [])
  } finally {
    cleanup(dir)
  }
})

function earlierCopies(dir, id) {
  const stem = id.split('/').pop()
  const copies = [
    [
      `${stem}.vue`,
      `${id}/${stem}.vue`,
      { '../view-owner/sample': `./${stem}.sample`, './parts/bar.vue': `./${stem}-bar.vue` }
    ],
    [
      `${stem}-bar.vue`,
      `${id}/parts/bar.vue`,
      { '../../view-owner/parts/facts.vue': `./${stem}-facts.vue` }
    ],
    [
      `${stem}-facts.vue`,
      'view/view-owner/parts/facts.vue',
      { '../lib/format': `./${stem}.format` }
    ],
    [`${stem}.sample.ts`, 'view/view-owner/sample.ts', { './lib/format': `./${stem}.format` }],
    [`${stem}.format.ts`, 'view/view-owner/lib/format.ts', null]
  ]
  return copies.map(([name, source, imports]) => {
    const content = rewriteImports(shippedBlock(source), imports)
    const path = `${VIEWS}/${name}`
    mkdirSync(join(dir, VIEWS), { recursive: true })
    writeFileSync(join(dir, path), content)
    return {
      path,
      source: `blocks/${source}`,
      variant: 'Data',
      ...(imports ? { imports } : {}),
      checksum: checksum(content)
    }
  })
}

function earlierApp() {
  const { dir } = sharedProject()
  const blocks = Object.fromEntries(
    ['view/view-alpha', 'view/view-beta'].map((id) => [
      id,
      { version: '6.0.0', files: earlierCopies(dir, id) }
    ])
  )
  writeFileSync(join(dir, 'azion-ui.blocks.json'), JSON.stringify({ blocks }))
  return dir
}

test('copies an earlier version duplicated keep passing, and add --force moves them to one copy', () => {
  const dir = earlierApp()
  try {
    assert.equal(views(dir).length, 10)
    assert.deepEqual(strict(dir), [])
    add(dir, 'view/view-gamma')
    assert.deepEqual(strict(dir), [])

    add(dir, 'view/view-alpha', '--variant', 'Loading')
    assert.ok(existsSync(join(dir, VIEWS, 'view-alpha-facts.vue')))
    assert.deepEqual(strict(dir), [])

    const moved = add(dir, 'view/view-alpha', '--force')
    assert.deepEqual(
      [...moved.superseded].sort(),
      ['view-alpha-facts.vue', 'view-alpha.format.ts', 'view-alpha.sample.ts'].map(
        (name) => `${VIEWS}/${name}`
      )
    )
    add(dir, 'view/view-beta', '--force')
    assert.deepEqual(
      views(dir).filter((name) => /facts|format|sample/.test(name)),
      SHARED
    )
    assertImportsResolve(dir)
    assert.deepEqual(strict(dir), [])
  } finally {
    cleanup(dir)
  }
})

test('an earlier copy that was edited or that the app imports is never deleted', () => {
  const dir = earlierApp()
  try {
    const format = `${VIEWS}/view-alpha.format.ts`
    writeFileSync(join(dir, format), `${text(dir, format)}export const mine = 1\n`)
    writeFileSync(join(dir, 'src/app.ts'), "import Facts from './views/view-beta-facts.vue'\n")
    const alpha = add(dir, 'view/view-alpha', '--force')
    assert.ok(alpha.warnings.some((line) => line.startsWith(format)))
    assert.match(text(dir, format), /mine/)
    const beta = add(dir, 'view/view-beta', '--force')
    assert.deepEqual(beta.superseded, [`${VIEWS}/view-beta.sample.ts`])
    assert.ok(existsSync(join(dir, VIEWS, 'view-beta-facts.vue')))
    assert.ok(existsSync(join(dir, VIEWS, 'view-beta.format.ts')))
    assertImportsResolve(dir)
  } finally {
    cleanup(dir)
  }
})

test('a flow records a shared block file under a block it draws', () => {
  const root = mkdtempSync(join(tmpdir(), 'azion-ui-shared-demo-'))
  try {
    const files = {
      'src/routes/app.ts':
        "const routes: RouteRecordRaw[] = [{ path: '/a', component: () => import('../pages/a.vue') }]\n",
      'src/pages/a.vue': "import A from '../blocks/a.vue'\n",
      'src/blocks/a.vue': "import s from './shared.vue'\n",
      'src/blocks/shared.vue': '<template />\n',
      'azion-ui.blocks.json': JSON.stringify({
        blocks: {
          'view/a': { files: [{ path: 'src/blocks/a.vue' }, { path: 'src/blocks/shared.vue' }] },
          'view/b': { files: [{ path: 'src/blocks/b.vue' }, { path: 'src/blocks/shared.vue' }] }
        }
      })
    }
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), content)
    }
    const flow = resolveFlow(root, { name: 'a', routes: ['/a'] })
    assert.deepEqual(flow.blocks, ['view/a'])
    assert.equal(flow.blockFiles.length, 2)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('end to end: two flows and three blocks that share files pass check --strict', (t) => {
  const parent = mkdtempSync(join(tmpdir(), 'azion-ui-e2e-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  const dir = join(parent, 'acme')
  createStarter(dir, 'site', { source: DEMOS, init: true, ci: false })
  installSharedBlocks(dir, { shipped: true })
  add(dir, 'flow/resources')
  add(dir, 'flow/network-lists')
  for (const id of ['view-alpha', 'view-beta', 'view-owner'])
    add(dir, `view/${id}`, '--dest', 'src/screens')
  assert.equal(views(dir, 'src/screens').length, 8)
  assert.deepEqual(typeErrors(dir, [FLOW_ROUTES_INDEX, 'src/screens/view-owner.sample.ts']), [])

  const checked = cliJson(dir, 'check', '--strict', '--no-lint')
  assert.deepEqual(
    checked.json.findings.filter((finding) => finding.severity === 'error'),
    []
  )
  assert.equal(checked.code, 0)
  writeFileSync(
    join(dir, 'src/screens/view-owner.format.ts'),
    'export const format = (value: string) => value\n'
  )
  const broken = cliJson(dir, 'check', '--strict', '--no-lint')
  assert.equal(broken.code, 1)
  assert.equal(broken.json.findings.filter((finding) => finding.source === 'blocks').length, 1)
})
