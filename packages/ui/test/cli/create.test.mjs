import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'

import { copyStarters } from '../../scripts/copy-starters.mjs'
import { blockDrift } from '../../src/cli/blocks.js'
import { runCheck } from '../../src/cli/check.js'
import { createStarter, DEMO_ONLY, starterSource, TEMPLATES } from '../../src/cli/create.js'
import { importSpecifiers, resolveImport } from '../../src/cli/demos.js'
import { planDoctor } from '../../src/cli/doctor.js'
import { MCP_PACKAGE, MCP_SERVER_NAME } from '../../src/cli/init/mcp.js'
import { resolveAzionUi } from '../../src/cli/source.js'
import { rangeAdmits } from '../../src/cli/toolchain.js'
import { CLI, PKG_ROOT } from './lib/cli-project.mjs'

const DEMOS = resolve(PKG_ROOT, '../../apps/demos')
const REPO = resolve(PKG_ROOT, '../..')

function installedManifest(dep) {
  for (const dir of [DEMOS, PKG_ROOT, REPO]) {
    const path = join(dir, 'node_modules', dep, 'package.json')
    if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8'))
  }
  return null
}

function fullRange(range) {
  return range
    .split('||')
    .map((alt) =>
      alt
        .trim()
        .replace(
          /^(\^|~)?(\d+)(\.\d+)?$/,
          (_, op = '', major, minor = '.0') => `${op}${major}${minor}.0`
        )
    )
    .join(' || ')
}

function rangeFloor(range) {
  return /(\d+\.\d+\.\d+)/.exec(range)?.[1] ?? null
}

function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-create-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

function walk(dir, rel = '') {
  return readdirSync(join(dir, rel), { withFileTypes: true }).flatMap((entry) => {
    const child = rel ? `${rel}/${entry.name}` : entry.name
    return entry.isDirectory() ? walk(dir, child) : [child]
  })
}

function sourceFiles(dir) {
  return walk(dir).filter((file) => file.startsWith('src/') && /\.(ts|vue|css)$/.test(file))
}

test('the repo checkout creates starters from apps/demos', () => {
  assert.equal(starterSource(), DEMOS)
})

for (const template of Object.keys(TEMPLATES)) {
  test(`create --template ${template} writes a self-contained app from the demo pages`, (t) => {
    const target = join(tempDir(t), `my-${template}`)
    const created = createStarter(target, template)
    assert.equal(created.name, `my-${template}`)

    for (const file of [
      'index.html',
      'package.json',
      'tsconfig.json',
      'vite.config.ts',
      'public/theme.js',
      '.gitignore',
      'src/main.ts',
      'src/app.vue',
      'src/router.ts',
      'src/lib/pages.ts',
      'src/pages/not-found-page.vue',
      'src/routes/app.ts',
      'src/routes/site.ts',
      'src/routes/docs.ts',
      'src/routes/auth.ts'
    ]) {
      assert.ok(existsSync(join(target, file)), `${template}: ${file}`)
    }
    for (const file of DEMO_ONLY) assert.ok(!existsSync(join(target, file)), `${template}: ${file}`)
    assert.ok(!existsSync(join(target, 'src/pages/demo-index-page.vue')))
    assert.match(
      readFileSync(join(target, 'index.html'), 'utf8'),
      new RegExp(`<title>my-${template}</title>`)
    )
    assert.doesNotMatch(readFileSync(join(target, 'vite.config.ts'), 'utf8'), /DEMOS_BASE/)

    for (const file of sourceFiles(target)) {
      const text = readFileSync(join(target, file), 'utf8')
      assert.doesNotMatch(
        text,
        /demo-bar\.vue|DemoBar|routes\/demo\b/,
        `${file} still refers to the demo chrome`
      )
      for (const spec of importSpecifiers(text).filter((s) => s.startsWith('.'))) {
        const found = resolveImport(target, file, spec)
        if (!found && !resolveImport(DEMOS, file, spec)) continue
        assert.ok(
          found && !found.startsWith('..'),
          `${file} imports ${spec}, which is not in the app`
        )
      }
    }

    for (const area of ['app', 'site', 'docs', 'auth']) {
      const routes = readFileSync(join(target, `src/routes/${area}.ts`), 'utf8')
      const kept = TEMPLATES[template].includes(area)
      if (!kept)
        assert.match(routes, /const routes: RouteRecordRaw\[\] = \[\]/, `${template}: ${area}`)
    }

    const pkg = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'))
    assert.equal(pkg.name, `my-${template}`)
    assert.equal(pkg.scripts.dev, 'vite')
    for (const dep of [
      'vue',
      'vue-router',
      '@aziontech/ui',
      '@aziontech/theme',
      '@aziontech/icons'
    ]) {
      assert.ok(pkg.dependencies[dep], `${template}: ${dep}`)
      assert.doesNotMatch(pkg.dependencies[dep], /workspace:/)
    }
    assert.match(pkg.dependencies['vue-router'], /^\^5\./, `${template}: vue-router 5`)
    assert.ok(pkg.devDependencies.vite && pkg.devDependencies.eslint)
    assert.ok(!JSON.stringify(pkg).includes('workspace:'))
    assert.ok(!readFileSync(join(target, 'tsconfig.json'), 'utf8').includes('extends'))

    const mcp = JSON.parse(readFileSync(join(target, '.mcp.json'), 'utf8'))
    assert.deepEqual(mcp.mcpServers[MCP_SERVER_NAME].args, ['-y', MCP_PACKAGE])
    assert.match(readFileSync(join(target, 'AGENTS.md'), 'utf8'), /azion-ui-usage/)
    assert.ok(existsSync(join(target, '.agents/skills/azion-ui-usage/SKILL.md')))
    assert.ok(
      readdirSync(join(target, '.agents/rules')).some((file) => file.startsWith('azion-ui-'))
    )
    assert.match(readFileSync(join(target, 'src/azion-ui.css'), 'utf8'), /@aziontech\/ui\/styles/)
    assert.ok(existsSync(join(target, 'src/azion-ui.sources.css')))
    assert.ok(walk(target).some((file) => /^eslint\.config\.[cm]?js$/.test(file)))
    assert.deepEqual(
      created.results.filter((result) => result.result === 'error'),
      []
    )
  })
}

test('create --template app carries the console pages, their blocks and the manifest', (t) => {
  const target = join(tempDir(t), 'console')
  createStarter(target, 'app')
  for (const file of [
    'src/pages/console-shell-page.vue',
    'src/pages/table-view-page.vue',
    'src/blocks/view-table.vue',
    'src/lib/store.ts'
  ]) {
    assert.ok(existsSync(join(target, file)), file)
  }
  assert.match(readFileSync(join(target, 'src/routes/app.ts'), 'utf8'), /path: '\/console'/)
  const manifest = JSON.parse(readFileSync(join(target, 'azion-ui.blocks.json'), 'utf8'))
  assert.ok(manifest.blocks['view/view-table'])
  for (const entry of Object.values(manifest.blocks)) {
    for (const file of entry.files) assert.ok(existsSync(join(target, file.path)), file.path)
  }
  const pkg = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'))
  assert.ok(pkg.dependencies['@tanstack/ai-vue'], 'the assistant pages bring their dependency')
})

test('the packaged starters create the same app as the repo pages', (t) => {
  const dir = tempDir(t)
  const pkg = join(dir, 'pkg')
  mkdirSync(pkg)
  assert.ok(copyStarters(DEMOS, pkg) > 0)
  const source = starterSource(pkg)
  assert.equal(source, join(pkg, 'starters/demos'))
  for (const template of Object.keys(TEMPLATES)) {
    const fromRepo = join(dir, 'repo', template)
    const fromPackage = join(dir, 'package', template)
    createStarter(fromRepo, template, { init: false })
    createStarter(fromPackage, template, { source, init: false })
    const files = walk(fromRepo).sort()
    assert.deepEqual(walk(fromPackage).sort(), files, template)
    for (const file of files) {
      assert.equal(
        readFileSync(join(fromPackage, file), 'utf8'),
        readFileSync(join(fromRepo, file), 'utf8'),
        `${template}: ${file}`
      )
    }
  }
})

test('create refuses an unknown template and a folder that is not empty', (t) => {
  const dir = tempDir(t)
  assert.throws(() => createStarter(join(dir, 'x'), 'mobile'), /Unknown template "mobile"/)
  mkdirSync(join(dir, 'taken'))
  writeFileSync(join(dir, 'taken', 'file.txt'), '')
  assert.throws(() => createStarter(join(dir, 'taken'), 'app'), /not empty/)
})

test('npx @aziontech/ui create <name> --template site runs from the CLI', (t) => {
  const dir = tempDir(t)
  const run = spawnSync(process.execPath, [CLI, 'create', 'my-site', '--template', 'site'], {
    cwd: dir,
    encoding: 'utf8'
  })
  assert.equal(run.status, 0, run.stderr)
  assert.match(run.stdout, /my-site from the site demo pages/)
  assert.match(run.stdout, /npm run dev/)
  assert.ok(existsSync(join(dir, 'my-site/.mcp.json')))
  const bad = spawnSync(process.execPath, [CLI, 'create', 'Bad Name'], {
    cwd: dir,
    encoding: 'utf8'
  })
  assert.equal(bad.status, 1)
  assert.match(bad.stderr, /not a valid app name/)
})

test('every peer range of the created app admits the version the app declares', (t) => {
  const target = join(tempDir(t), 'peers')
  createStarter(target, 'app', { init: false })
  const pkg = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'))
  const declared = { ...pkg.dependencies, ...pkg.devDependencies }
  const checked = []
  for (const [dep, range] of Object.entries(declared)) {
    if (dep.startsWith('@aziontech/')) continue
    const manifest = installedManifest(dep)
    if (!manifest) continue
    assert.ok(rangeAdmits(range, manifest.version), `${dep} ${range} admits ${manifest.version}`)
    for (const [peer, peerRange] of Object.entries(manifest.peerDependencies ?? {})) {
      if (!declared[peer]) continue
      const floor = rangeFloor(declared[peer])
      assert.ok(
        floor && rangeAdmits(fullRange(peerRange), floor),
        `${dep}@${manifest.version} wants ${peer} ${peerRange}; the app declares ${declared[peer]}, which npm install refuses`
      )
      checked.push(`${dep} > ${peer}`)
    }
  }
  assert.ok(checked.includes('@vitejs/plugin-vue > vite'), checked.join(', '))
})

test('the created app type-checks and builds with its own toolchain', (t) => {
  const target = join(tempDir(t), 'toolchain')
  createStarter(target, 'app')
  const pkg = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'))
  for (const dep of ['typescript', 'vue-tsc', '@types/node']) {
    assert.ok(pkg.devDependencies[dep], `devDependencies.${dep}`)
  }
  assert.match(pkg.devDependencies.typescript, /^\^6\./)
  assert.equal(pkg.scripts.typecheck, 'vue-tsc --noEmit')
  assert.equal(pkg.scripts.postinstall, 'azion-ui css')
  const tsconfig = JSON.parse(readFileSync(join(target, 'tsconfig.json'), 'utf8'))
  assert.ok(tsconfig.compilerOptions.types.includes('node'))
  assert.ok(tsconfig.compilerOptions.lib.includes('ES2023'), 'toReversed and findLastIndex')
  assert.match(readFileSync(join(target, 'src/styles/main.css'), 'utf8'), /--demo-bar-height: 0;/)
})

test('the created app keeps its settings under its own name, not the demos key', (t) => {
  const target = join(tempDir(t), 'acme-console')
  createStarter(target, 'app', { init: false })
  for (const file of walk(target)) {
    assert.doesNotMatch(readFileSync(join(target, file), 'utf8'), /azion-ui-demos:/, file)
  }
  assert.match(readFileSync(join(target, 'index.html'), 'utf8'), /%BASE_URL%theme\.js/)
  assert.match(readFileSync(join(target, 'public/theme.js'), 'utf8'), /'azion-ui-color-mode'/)
  assert.match(readFileSync(join(target, 'src/lib/settings.ts'), 'utf8'), /'acme-console:'/)
})

test('the created app records its blocks at the canonical copy: no drift, no review warnings, bound values left to vue-tsc', (t) => {
  const target = join(tempDir(t), 'records')
  createStarter(target, 'app', { init: false })
  const ui = resolveAzionUi(target)
  assert.deepEqual(blockDrift(target, ui), [])
  const manifest = JSON.parse(readFileSync(join(target, 'azion-ui.blocks.json'), 'utf8'))
  for (const entry of Object.values(manifest.blocks)) assert.equal(entry.version, ui.version)
  const findings = runCheck(target, ui, { lint: false }).findings
  assert.deepEqual(
    findings.filter((f) => f.source === 'migration' || f.source === 'blocks'),
    []
  )
  const edited = join(target, 'src/blocks/detail-ticket.vue')
  writeFileSync(
    edited,
    readFileSync(edited, 'utf8').replace(
      ':severity="statusSeverity[ticket.status]"',
      ':severity="ticketSeverity"'
    )
  )
  const review = () =>
    runCheck(target, ui, { lint: false }).findings.filter((f) => f.source === 'migration')
  assert.deepEqual(review(), [])
  const pkgPath = join(target, 'package.json')
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  delete pkg.devDependencies['vue-tsc']
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2))
  const untyped = review()
  assert.equal(untyped.length, 1)
  assert.match(untyped[0].message, /v5 value to review: .*ticketSeverity/)
})

test('doctor right after create and install warns that the css sources are not generated yet', (t) => {
  const target = join(tempDir(t), 'before-install')
  createStarter(target, 'app')
  mkdirSync(join(target, 'node_modules/@aziontech'), { recursive: true })
  symlinkSync(PKG_ROOT, join(target, 'node_modules/@aziontech/ui'), 'dir')
  const sources = planDoctor(target).find((c) => c.check === 'azion-ui css sources')
  assert.equal(sources.status, 'warn')
  assert.match(sources.detail, /not generated yet/)
})
