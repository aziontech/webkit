import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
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
import { join, resolve } from 'node:path'
import test from 'node:test'

import { copyStarters } from '../../scripts/copy-starters.mjs'
import { createStarter, DEMO_ONLY, starterSource, TEMPLATES } from '../../src/cli/create.js'
import { importSpecifiers, resolveImport } from '../../src/cli/demos.js'
import { MCP_PACKAGE, MCP_SERVER_NAME } from '../../src/cli/init/mcp.js'
import { CLI, PKG_ROOT } from './lib/cli-project.mjs'

const DEMOS = resolve(PKG_ROOT, '../../apps/demos')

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
    'src/components/console-shell.vue',
    'src/pages/table-view-page.vue',
    'src/blocks/table-view.vue',
    'src/lib/store.ts'
  ]) {
    assert.ok(existsSync(join(target, file)), file)
  }
  assert.match(readFileSync(join(target, 'src/routes/app.ts'), 'utf8'), /path: '\/app'/)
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
