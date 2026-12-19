import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { applyPlan } from '../../src/cli/apply.js'
import { patchHtmlLang } from '../../src/cli/init/html-lang.js'
import { planInit } from '../../src/cli/plan.js'

const CREATE_VUE_HTML =
  '<!DOCTYPE html>\n<html lang="">\n  <head>\n    <meta charset="UTF-8">\n  </head>\n</html>\n'

test('an empty or missing page language becomes en', () => {
  assert.match(patchHtmlLang(CREATE_VUE_HTML), /<html lang="en">/)
  assert.equal(patchHtmlLang("<html lang=''>"), '<html lang="en">')
  assert.equal(patchHtmlLang('<html class="dark">'), '<html lang="en" class="dark">')
  assert.equal(patchHtmlLang('<HTML>'), '<HTML lang="en">')
})

test('a page language the app set is kept', () => {
  for (const html of [
    '<html lang="pt-BR">',
    "<html dir='rtl' lang='ar'>",
    '<div>no document</div>'
  ]) {
    assert.equal(patchHtmlLang(html), html)
  }
})

test('init sets the page language in a create-vue index.html, once', () => {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-html-lang-'))
  try {
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0' }))
    writeFileSync(join(dir, 'index.html'), CREATE_VUE_HTML)
    const plan = planInit(dir, {})
    assert.ok(plan.some((a) => a.path === 'index.html'))
    applyPlan(dir, plan)
    assert.match(readFileSync(join(dir, 'index.html'), 'utf8'), /<html lang="en">/)
    assert.ok(!planInit(dir, {}).some((a) => a.path === 'index.html'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
