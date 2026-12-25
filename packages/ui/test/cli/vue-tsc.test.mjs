import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { applyPlan } from '../../src/cli/apply.js'
import { planDoctor } from '../../src/cli/doctor.js'
import { planInit } from '../../src/cli/plan.js'
import { rangeAdmits, VUE_TSC_BROKEN, VUE_TSC_KNOWN_GOOD } from '../../src/cli/toolchain.js'

function makeProject(pkg, files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-vue-tsc-'))
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'app', ...pkg }, null, 2))
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true })
    writeFileSync(join(dir, rel), content)
  }
  return dir
}

const installed = (name, version) => ({
  [`node_modules/${name}/package.json`]: JSON.stringify({ name, version })
})

const vueTscCheck = (dir) => planDoctor(dir).find((c) => c.check === 'vue-tsc version')

test('rangeAdmits matches the ranges package managers resolve', () => {
  assert.equal(rangeAdmits('^3.3.14', '3.3.14'), true)
  assert.equal(rangeAdmits('^3.2.5', '3.3.14'), true)
  assert.equal(rangeAdmits('~3.3.0', '3.3.14'), true)
  assert.equal(rangeAdmits('latest', '3.3.14'), true)
  assert.equal(rangeAdmits('3.3.14', '3.3.14'), true)
  assert.equal(rangeAdmits('3.3.13', '3.3.14'), false)
  assert.equal(rangeAdmits('~3.2.0', '3.3.14'), false)
  assert.equal(rangeAdmits('^3.3.15', '3.3.14'), false)
  assert.equal(rangeAdmits('^2.0.0', '3.3.14'), false)
})

test('init never rewrites the vue-tsc version and advises the known-good pin instead', () => {
  const dir = makeProject({ devDependencies: { 'vue-tsc': '^3.3.14', typescript: '~5.9.3' } })
  try {
    const plan = planInit(dir, { wireEntry: false })
    assert.ok(!plan.some((a) => a.type === 'add-dep' && a.dep === 'vue-tsc'))
    const note = plan.find((a) => a.type === 'advise' && a.message.includes('vue-tsc'))
    assert.match(note.message, /left as it is/)
    assert.ok(note.message.includes(`vue-tsc@${VUE_TSC_KNOWN_GOOD}`))
    applyPlan(dir, plan)
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    assert.equal(pkg.devDependencies['vue-tsc'], '^3.3.14')
    assert.equal(pkg.devDependencies.typescript, '~5.9.3')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the vue-tsc note names each known bug once, with every release it affects', () => {
  const dir = makeProject({ devDependencies: { 'vue-tsc': '^3.2.6' } })
  try {
    const note = planInit(dir, { wireEntry: false }).find(
      (a) => a.type === 'advise' && a.message.includes('vue-tsc')
    )
    assert.match(note.message, /vue-tsc 3\.3\.12 and 3\.3\.13: /)
    assert.equal(note.message.split('drops the loop variable').length, 2)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('init leaves a safe vue-tsc pin alone', () => {
  const dir = makeProject({ devDependencies: { 'vue-tsc': '3.3.11' } })
  try {
    const plan = planInit(dir, { wireEntry: false })
    assert.equal(
      plan.some((a) => a.type === 'add-dep' && a.dep === 'vue-tsc'),
      false
    )
    applyPlan(dir, plan)
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    assert.equal(pkg.devDependencies['vue-tsc'], '3.3.11')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('init advises the known-good vue-tsc in a TypeScript project without it', () => {
  const dir = makeProject({}, { 'tsconfig.json': '{}' })
  try {
    const plan = planInit(dir, { wireEntry: false })
    const note = plan.find((a) => a.type === 'advise' && a.message.includes('vue-tsc@'))
    assert.ok(note.message.includes(`vue-tsc@${VUE_TSC_KNOWN_GOOD}`))
    assert.equal(
      plan.some((a) => a.type === 'add-dep' && a.dep === 'vue-tsc'),
      false
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('init says nothing about vue-tsc in a JavaScript project', () => {
  const dir = makeProject({})
  try {
    const plan = planInit(dir, { wireEntry: false }).filter(
      (a) => a.type === 'add-dep' || a.type === 'advise'
    )
    assert.equal(
      plan.some((a) => JSON.stringify(a).includes('vue-tsc')),
      false
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor warns when vue-tsc 3.3.14 is installed', () => {
  const dir = makeProject(
    { devDependencies: { 'vue-tsc': '^3.3.8' } },
    { ...installed('vue-tsc', '3.3.14'), ...installed('@vue/language-core', '3.3.14') }
  )
  try {
    const check = vueTscCheck(dir)
    assert.equal(check.status, 'warn')
    assert.match(check.detail, /3\.3\.14/)
    assert.match(check.detail, new RegExp(`vue-tsc@${VUE_TSC_KNOWN_GOOD.replaceAll('.', '\\.')}`))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

for (const broken of ['3.3.12', '3.3.13']) {
  test(`doctor warns when vue-tsc ${broken} is installed`, () => {
    const dir = makeProject(
      { devDependencies: { 'vue-tsc': broken } },
      { ...installed('vue-tsc', broken), ...installed('@vue/language-core', broken) }
    )
    try {
      assert.equal(vueTscCheck(dir).status, 'warn')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
}

test('doctor accepts an installed known-good vue-tsc', () => {
  const dir = makeProject(
    { devDependencies: { 'vue-tsc': VUE_TSC_KNOWN_GOOD } },
    {
      ...installed('vue-tsc', VUE_TSC_KNOWN_GOOD),
      ...installed('@vue/language-core', VUE_TSC_KNOWN_GOOD)
    }
  )
  try {
    assert.equal(vueTscCheck(dir).status, 'ok')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor warns on an uninstalled range that resolves to the broken release', () => {
  const dir = makeProject({ devDependencies: { 'vue-tsc': '^3.3.14' } })
  try {
    assert.equal(vueTscCheck(dir).status, 'warn')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the package README recommends the known good vue-tsc, never a broken release', () => {
  const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8')
  assert.ok(readme.includes(`Use \`vue-tsc\` ${VUE_TSC_KNOWN_GOOD} or later`))
  for (const version of Object.keys(VUE_TSC_BROKEN))
    assert.ok(!readme.includes(`Use \`vue-tsc\` ${version}`), version)
})
