import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { lineDiff, unifiedDiff } from '../../src/cli/text-diff.js'
import { cleanup, cli, cliJson, makeProject } from './lib/cli-project.mjs'

const BLOCK = 'edit/edit-delete-dialog'

test('unifiedDiff renders hunks with context and line ranges', () => {
  const a = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'].join('\n')
  const b = ['one', 'two', 'THREE', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].join(
    '\n'
  )
  assert.equal(unifiedDiff(a, a), '')
  assert.equal(
    unifiedDiff(a, b, { oldLabel: 'a', newLabel: 'b', context: 1 }),
    [
      '--- a',
      '+++ b',
      '@@ -2,3 +2,3 @@',
      ' two',
      '-three',
      '+THREE',
      ' four',
      '@@ -9 +9,2 @@',
      ' nine',
      '+ten',
      ''
    ].join('\n')
  )
  assert.deepEqual(
    lineDiff('x\ny\n', 'y\n').map((op) => op.t),
    ['-', ' ']
  )
})

test('diff reports identical copies with exit 0 and edits as a unified diff with exit 1', () => {
  const dir = makeProject()
  try {
    assert.equal(cli(dir, 'add', BLOCK).code, 0)
    const same = cli(dir, 'diff', BLOCK)
    assert.equal(same.code, 0, same.stderr)
    assert.match(same.stdout, /identical/)

    const file = join(dir, 'src/views/edit-delete-dialog.vue')
    const src = readFileSync(file, 'utf8')
    writeFileSync(file, src.replace('<template>', '<template>\n  <!-- local -->'))
    const changed = cli(dir, 'diff', 'src/views/edit-delete-dialog.vue')
    assert.equal(changed.code, 1)
    assert.match(changed.stdout, /\+1 -0/)
    assert.match(changed.stdout, /^\+  <!-- local -->$/m)
    assert.ok(!changed.stdout.includes('\x1b['), 'no colour when not a TTY')

    const json = cliJson(dir, 'diff', 'edit-delete-dialog')
    assert.equal(json.code, 1)
    assert.equal(json.json.differs, true)
    const edited = json.json.files.find((f) => f.path === 'src/views/edit-delete-dialog.vue')
    assert.equal(edited.status, 'modified')
    assert.equal(edited.editedLocally, true)
    assert.equal(edited.upstreamChanged, false)
    const sample = json.json.files.find((f) => f.path === 'src/views/edit-delete-dialog.sample.ts')
    assert.equal(sample.status, 'identical')
  } finally {
    cleanup(dir)
  }
})

test('diff flags a canonical block that changed since the copy, and unknown targets', () => {
  const dir = makeProject()
  try {
    assert.equal(cli(dir, 'add', BLOCK).code, 0)
    const manifestPath = join(dir, 'azion-ui.blocks.json')
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
    manifest.blocks[BLOCK].version = '0.0.1'
    manifest.blocks[BLOCK].files[0].checksum = 'sha256:old'
    writeFileSync(manifestPath, JSON.stringify(manifest))
    const r = cli(dir, 'diff', BLOCK)
    assert.match(r.stdout, /changed since it was copied \(0\.0\.1 →/)

    const missing = cli(dir, 'diff', 'auth/no-such-block')
    assert.equal(missing.code, 2)
    assert.match(missing.stderr, /not recorded in azion-ui\.blocks\.json/)
  } finally {
    cleanup(dir)
  }
})

test('diff --rehash records the installed canonical as reviewed and keeps local edits flagged', () => {
  const dir = makeProject()
  try {
    assert.equal(cli(dir, 'add', BLOCK).code, 0)
    const manifestPath = join(dir, 'azion-ui.blocks.json')
    const fresh = JSON.parse(readFileSync(manifestPath, 'utf8')).blocks[BLOCK]
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
    manifest.blocks[BLOCK].version = '0.0.1'
    manifest.blocks[BLOCK].files[0].checksum = 'sha256:old'
    writeFileSync(manifestPath, JSON.stringify(manifest))
    const file = join(dir, 'src/views/edit-delete-dialog.vue')
    writeFileSync(
      file,
      readFileSync(file, 'utf8').replace('<template>', '<template>\n  <!-- local -->')
    )

    const r = cliJson(dir, 'diff', BLOCK, '--rehash')
    assert.equal(r.code, 0, r.stderr)
    assert.equal(r.json.rehashed.length, 1)
    const after = JSON.parse(readFileSync(manifestPath, 'utf8')).blocks[BLOCK]
    assert.equal(after.version, fresh.version)
    assert.equal(after.files[0].checksum, fresh.files[0].checksum)
    const diff = cliJson(dir, 'diff', BLOCK)
    assert.ok(diff.json.files.every((f) => !f.upstreamChanged))
    const edited = diff.json.files.find((f) => f.path === 'src/views/edit-delete-dialog.vue')
    assert.equal(edited.editedLocally, true)
    assert.match(cli(dir, 'diff', BLOCK, '--rehash').stdout, /already matches/)
    assert.equal(cli(dir, 'diff', 'auth/no-such-block', '--rehash').code, 2)
  } finally {
    cleanup(dir)
  }
})
