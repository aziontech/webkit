import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { applyPlan } from '../../src/cli/apply.js'
import { appLayout } from '../../src/cli/app-layout.js'
import { planDoctor } from '../../src/cli/doctor.js'
import { planInit } from '../../src/cli/plan.js'
import { cleanup, cli, cliJson, makeProject } from './lib/cli-project.mjs'

const NUXT_CONFIG = 'export default defineNuxtConfig({})\n'
const nuxt4 = (files = {}) =>
  makeProject({ 'nuxt.config.ts': NUXT_CONFIG, 'app/app.vue': '<template />\n', ...files })
const nuxt3 = (files = {}) =>
  makeProject({ 'nuxt.config.ts': NUXT_CONFIG, 'app.vue': '<template />\n', ...files })
const find = (report, check) => report.find((c) => c.check === check)

test('appLayout: Vite, Nuxt 4 (app/), Nuxt 3 (root) and an explicit srcDir', () => {
  const dirs = [
    makeProject({ 'src/main.ts': '' }),
    nuxt4(),
    nuxt3(),
    makeProject({
      'nuxt.config.mjs': "export default defineNuxtConfig({ srcDir: './client/' })\n",
      'app/legacy.vue': ''
    })
  ]
  try {
    const [vite, four, three, explicit] = dirs.map(appLayout)
    assert.equal(vite.framework, 'vite')
    assert.equal(vite.srcDir, 'src')
    assert.equal(four.framework, 'nuxt')
    assert.equal(four.srcDir, 'app')
    assert.equal(four.fileRouted, true)
    assert.equal(three.srcDir, '.')
    assert.equal(explicit.srcDir, 'client')
    assert.equal(explicit.nuxtConfig, 'nuxt.config.mjs')
    assert.match(explicit.srcReason, /srcDir in nuxt\.config\.mjs/)
  } finally {
    dirs.forEach(cleanup)
  }
})

test('init on Nuxt 4 writes the stylesheets into app/ and says how to wire nuxt.config', () => {
  const dir = nuxt4()
  try {
    const plan = planInit(dir, {})
    applyPlan(dir, plan)
    const css = readFileSync(join(dir, 'app/azion-ui.css'), 'utf8')
    assert.match(css, /@import '\.\/azion-ui\.sources\.css';/)
    assert.match(css, /@source not '\.\.\/\.agents';/)
    assert.ok(existsSync(join(dir, 'app/azion-ui.sources.css')))
    assert.ok(!existsSync(join(dir, 'src')))
    const advice = plan.filter((a) => a.type === 'advise').map((a) => a.message)
    assert.ok(advice.some((m) => m.includes("css: ['~/azion-ui.css']")))
    assert.ok(advice.some((m) => m.includes("azionUi({ file: 'azion-ui.sources.css' })")))
  } finally {
    cleanup(dir)
  }
})

test('init on Nuxt 3 writes the stylesheets at the root, excluding ./ guidance files', () => {
  const dir = nuxt3()
  try {
    applyPlan(dir, planInit(dir, {}))
    const css = readFileSync(join(dir, 'azion-ui.css'), 'utf8')
    assert.match(css, /@source not '\.\/AGENTS\.md';/)
    assert.ok(existsSync(join(dir, 'azion-ui.sources.css')))
    assert.ok(!existsSync(join(dir, 'src')))
    assert.equal(find(planDoctor(dir), 'theme import').status, 'ok')
    assert.equal(find(planDoctor(dir), 'azion-ui.css @source not').status, 'ok')
  } finally {
    cleanup(dir)
  }
})

test('css and doctor follow an explicit srcDir', () => {
  const dir = makeProject(
    {
      'nuxt.config.ts':
        "import azionUi from '@aziontech/ui/vite-plugin'\nexport default defineNuxtConfig({\n  srcDir: 'client',\n  css: ['~/azion-ui.css'],\n  vite: { plugins: [azionUi({ file: 'azion-ui.sources.css' })] }\n})\n",
      'client/app.vue': '<template />\n'
    },
    { installAzionUi: true }
  )
  try {
    applyPlan(dir, planInit(dir, {}))
    const r = cli(dir, 'css')
    assert.equal(r.code, 0, r.stderr)
    assert.match(r.stdout, /client\/azion-ui\.sources\.css/)
    const report = planDoctor(dir)
    assert.equal(find(report, 'theme import').status, 'ok')
    assert.match(find(report, 'theme import').detail, /^client\/azion-ui\.css/)
    assert.equal(find(report, 'styles import').status, 'ok')
    assert.equal(find(report, 'ui vite plugin').status, 'ok')
  } finally {
    cleanup(dir)
  }
})

test('add on Nuxt copies outside pages/ and prints no route', () => {
  const dir = nuxt4()
  try {
    const r = cli(dir, 'add', 'create/create-hub')
    assert.equal(r.code, 0, r.stderr)
    assert.ok(existsSync(join(dir, 'app/views/create-hub.vue')))
    assert.doesNotMatch(r.stdout, /Add the route|component: \(\) => import/)
    assert.match(r.stdout, /No route to add: .*the file decides the route/)
    assert.match(r.stdout, /app\/pages\/create-hub\.vue/)
    const dry = cliJson(dir, 'add', 'create/create-hub', '--dest', 'app/screens', '--dry-run')
    assert.equal(dry.json.route.fileRouted, true)
    assert.equal(dry.json.route.entry, null)
  } finally {
    cleanup(dir)
  }
})

test('doctor reports "not checked" when a Nuxt app has no azion-ui.css to read', () => {
  const dir = nuxt4({
    'nuxt.config.ts': "export default defineNuxtConfig({ css: ['~/main.css'] })\n"
  })
  try {
    const report = planDoctor(dir)
    for (const check of ['theme import', 'azion-ui.css @source', 'azion-ui.css @source not']) {
      assert.equal(find(report, check).status, 'skip', check)
      assert.match(find(report, check).detail, /app\/azion-ui\.css was not found/)
    }
    const r = cli(dir, 'doctor')
    assert.match(r.stdout, /^NOT CHECKED theme import — /m)
    assert.match(r.stdout, /, 4 not checked, /)
    assert.doesNotMatch(r.stdout, /FAIL {2}theme import/)
  } finally {
    cleanup(dir)
  }
})
