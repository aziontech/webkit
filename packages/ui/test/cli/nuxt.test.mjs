import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'

import { applyPlan } from '../../src/cli/apply.js'
import { appLayout } from '../../src/cli/app-layout.js'
import { planDoctor } from '../../src/cli/doctor.js'
import { planInit } from '../../src/cli/plan.js'
import azionUi from '../../src/vite-plugin.js'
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

test('init on Nuxt 4 writes the stylesheets into app/ and wires nuxt.config', () => {
  const dir = nuxt4()
  try {
    const plan = planInit(dir, {})
    applyPlan(dir, plan)
    const css = readFileSync(join(dir, 'app/azion-ui.css'), 'utf8')
    assert.match(css, /@import '\.\/azion-ui\.sources\.css';/)
    assert.match(css, /@source not '\.\.\/\.agents';/)
    assert.ok(existsSync(join(dir, 'app/azion-ui.sources.css')))
    assert.ok(!existsSync(join(dir, 'src')))
    const config = readFileSync(join(dir, 'nuxt.config.ts'), 'utf8')
    assert.match(config, /^import tailwindcss from '@tailwindcss\/vite'$/m)
    assert.match(config, /^import azionUi from '@aziontech\/ui\/vite-plugin'$/m)
    assert.match(config, /css: \['~\/azion-ui\.css'\]/)
    assert.match(config, /plugins: \[tailwindcss\(\), azionUi\(\)\]/)
    assert.match(config, /ssr: \{ noExternal: \['@aziontech\/ui'\] \}/)
    assert.match(config, /app: \{ head: \{ htmlAttrs: \{ lang: 'en' \} \} \}/)
    assert.ok(!existsSync(join(dir, 'postcss.config.mjs')))
    const deps = plan.filter((a) => a.type === 'add-dep').map((a) => a.dep)
    assert.ok(deps.includes('@tailwindcss/vite'))
    assert.ok(!deps.includes('@tailwindcss/postcss'))
    assert.ok(!planInit(dir, {}).some((a) => a.path === 'nuxt.config.ts'))
    assert.equal(find(planDoctor(dir), 'ui vite plugin').status, 'ok')
  } finally {
    cleanup(dir)
  }
})

test('init leaves a nuxt.config it cannot read safely and prints the lines', () => {
  const config = 'const base = {}\nexport default defineNuxtConfig({ ...base, ssr: false })\n'
  const dir = nuxt4({ 'nuxt.config.ts': config })
  try {
    const plan = planInit(dir, {})
    assert.ok(!plan.some((a) => a.path === 'nuxt.config.ts'))
    const note = plan.find((a) => a.type === 'advise' && /was not edited/.test(a.message))
    assert.match(note.message, /a spread, a shorthand or a method/)
    assert.match(note.message, /plugins: \[tailwindcss\(\), azionUi\(\)\]/)
    assert.match(note.message, /htmlAttrs: \{ lang: 'en' \}/)
    applyPlan(dir, plan)
    assert.equal(readFileSync(join(dir, 'nuxt.config.ts'), 'utf8'), config)
  } finally {
    cleanup(dir)
  }
})

test('init advises the page language when nuxt.config already has an app entry', () => {
  const dir = nuxt4({
    'nuxt.config.ts': "export default defineNuxtConfig({\n  app: { head: { title: 'Acme' } }\n})\n"
  })
  try {
    const plan = planInit(dir, {})
    const write = plan.find((a) => a.type === 'write' && a.path === 'nuxt.config.ts')
    assert.doesNotMatch(write.content, /htmlAttrs/)
    const note = plan.find((a) => a.type === 'advise' && /page language/.test(a.message))
    assert.match(note.message, /app\.head\.htmlAttrs\.lang/)
  } finally {
    cleanup(dir)
  }
})

test('init --dry-run prints the nuxt.config diff and writes nothing', () => {
  const dir = nuxt4()
  try {
    const r = cli(dir, 'init', '--dry-run', '--yes')
    assert.equal(r.code, 0, r.stderr)
    assert.match(r.stdout, /^PLAN {3}edit nuxt\.config\.ts$/m)
    assert.match(r.stdout, /^ +\+ {2}css: \['~\/azion-ui\.css'\],$/m)
    assert.match(r.stdout, /^ +\+import azionUi from '@aziontech\/ui\/vite-plugin'$/m)
    assert.equal(readFileSync(join(dir, 'nuxt.config.ts'), 'utf8'), NUXT_CONFIG)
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

const hookOf = (dir) => readFileSync(join(dir, '.husky/pre-commit'), 'utf8')

test('the pre-commit hook lints the Nuxt source: app/, the root, or an explicit srcDir', () => {
  const cases = [
    [nuxt4({ '.husky/pre-commit': 'npm test\n' }), 'app', '"app/**/*.{css,scss,vue}"'],
    [nuxt3({ '.husky/pre-commit': 'npm test\n' }), '.', '"./**/*.{css,scss,vue}"'],
    [
      makeProject({
        'nuxt.config.ts': "export default defineNuxtConfig({ srcDir: 'client/' })\n",
        '.husky/pre-commit': 'npm test\n'
      }),
      'client',
      '"client/**/*.{css,scss,vue}"'
    ]
  ]
  try {
    for (const [dir, root, glob] of cases) {
      applyPlan(dir, planInit(dir, {}))
      const hook = hookOf(dir)
      assert.ok(hook.startsWith('npm test\n'), hook)
      assert.match(
        hook,
        new RegExp(`^npx eslint ${root.replace('.', '\\.')} --no-error-on-unmatched-pattern$`, 'm')
      )
      assert.ok(hook.includes(`npx stylelint ${glob} --allow-empty-input`), hook)
      assert.doesNotMatch(hook, /\bsrc\b/)
      applyPlan(dir, planInit(dir, {}))
      assert.equal(hookOf(dir), hook, 'a second init changes nothing')
      assert.equal(find(planDoctor(dir), 'pre-commit hook').status, 'ok')
    }
  } finally {
    cases.forEach(([dir]) => cleanup(dir))
  }
})

test('a src/ hook an earlier init wrote into a Nuxt app is pointed at app/, keeping user lines', () => {
  const earlier =
    'npm test\n# Lint the source with the Azion UI rules before every commit.\nnpx eslint src --no-error-on-unmatched-pattern\nnpx stylelint "src/**/*.{css,scss,vue}" --allow-empty-input\n'
  const dir = nuxt4({ '.husky/pre-commit': earlier })
  try {
    const doctor = find(planDoctor(dir), 'pre-commit hook')
    assert.equal(doctor.status, 'warn')
    assert.match(doctor.detail, /lints src\/, but the app source is app\//)
    const plan = planInit(dir, {})
    assert.ok(!plan.some((a) => a.type === 'append' && a.path === '.husky/pre-commit'))
    applyPlan(dir, plan)
    assert.equal(hookOf(dir), earlier.replaceAll('src', 'app'))
    assert.equal(find(planDoctor(dir), 'pre-commit hook').status, 'ok')
  } finally {
    cleanup(dir)
  }
})

test('the Vite plugin writes <srcDir>/azion-ui.sources.css by default, whatever the Vite root', () => {
  const dir = nuxt4({
    'app/pages/index.vue': "<script setup>\nimport Button from '@aziontech/ui/button'\n</script>\n"
  })
  try {
    for (const root of [join(dir, 'app'), dir]) {
      const target = join(dir, 'app/azion-ui.sources.css')
      if (existsSync(target)) unlinkSync(target)
      const plugin = azionUi()
      plugin.configResolved({ root })
      plugin.buildEnd()
      assert.ok(existsSync(target), root)
      assert.ok(!existsSync(join(dir, 'src')), root)
      assert.ok(!existsSync(join(dir, 'app/src')), root)
    }
    const explicit = azionUi({ file: 'custom.sources.css' })
    explicit.configResolved({ root: join(dir, 'app') })
    explicit.buildEnd()
    assert.ok(existsSync(join(dir, 'app/custom.sources.css')))
  } finally {
    cleanup(dir)
  }
})

test('doctor warns when defineProps takes a type imported through a Nuxt alias', async () => {
  const { aliasedPropsTypes } = await import('../../src/cli/doctor/nuxt-checks.js')
  const aliased =
    "<script setup lang=\"ts\">\nimport type { FieldProps } from '~/types/field'\nimport { type RowProps as Row } from '@/types/row'\nconst props = defineProps<FieldProps>()\ndefineProps<Row>()\n</script>\n"
  assert.deepEqual(aliasedPropsTypes(aliased), [
    { name: 'FieldProps', from: '~/types/field' },
    { name: 'Row', from: '@/types/row' }
  ])
  const relative =
    "<script setup lang=\"ts\">\nimport type { FieldProps } from '../types/field'\nimport { useThing } from '~/composables/thing'\nwithDefaults(defineProps<FieldProps>(), {})\n</script>\n"
  assert.deepEqual(aliasedPropsTypes(relative), [])

  const dir = nuxt4({ 'app/components/field-row.vue': aliased })
  try {
    const warned = find(planDoctor(dir), 'props type imports')
    assert.equal(warned.status, 'warn')
    assert.match(
      warned.detail,
      /app\/components\/field-row\.vue \(FieldProps from ~\/types\/field\)/
    )
    assert.match(warned.detail, /relative path/)
  } finally {
    cleanup(dir)
  }
  const clean = nuxt4({ 'app/components/field-row.vue': relative })
  try {
    assert.equal(find(planDoctor(clean), 'props type imports').status, 'ok')
  } finally {
    cleanup(clean)
  }
  const vite = makeProject({ 'src/components/field-row.vue': aliased })
  try {
    assert.equal(find(planDoctor(vite), 'props type imports'), undefined)
  } finally {
    cleanup(vite)
  }
})
