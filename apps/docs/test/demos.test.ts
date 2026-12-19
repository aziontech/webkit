import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { buildIndex } from '../plugins/content.ts'
import { copyDemos } from '../plugins/demos.ts'

test('copyDemos puts the demos build under dist/demos and replaces an older copy', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'docs-demos-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const dist = join(dir, 'dist')
  const build = join(dir, 'dist-docs')
  mkdirSync(join(build, 'assets'), { recursive: true })
  mkdirSync(join(dist, 'demos'), { recursive: true })
  writeFileSync(join(dist, 'demos', 'stale.js'), '')
  writeFileSync(join(build, 'index.html'), '<script src="/demos/assets/main.js"></script>')
  writeFileSync(join(build, 'assets', 'main.js'), '')
  assert.equal(copyDemos(dist, build), true)
  assert.match(readFileSync(join(dist, 'demos', 'index.html'), 'utf8'), /\/demos\/assets\//)
  assert.ok(existsSync(join(dist, 'demos', 'assets', 'main.js')))
  assert.ok(!existsSync(join(dist, 'demos', 'stale.js')))
})

test('copyDemos leaves dist alone when the demos were not built', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'docs-demos-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  assert.equal(copyDemos(join(dir, 'dist'), join(dir, 'missing')), false)
  assert.ok(!existsSync(join(dir, 'dist')))
})

test('a block page links to the first demo route that uses the block', () => {
  const { blocks } = buildIndex()
  assert.equal(
    blocks.find((block) => block.id === 'view/view-table')?.demo,
    '/demos/console/resources'
  )
  assert.equal(
    blocks.find((block) => block.id === 'edit/edit-delete-dialog')?.demo,
    '/demos/console/resources/1020655/delete'
  )
})
