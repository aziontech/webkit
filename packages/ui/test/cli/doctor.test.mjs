import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { planInit } from '../../src/cli/plan.js'
import { applyPlan } from '../../src/cli/apply.js'
import { planDoctor } from '../../src/cli/doctor.js'
import { LEGACY_MCP_SERVER_ARGS, LEGACY_MCP_SERVER_NAME } from '../../src/cli/init/mcp.js'

function makeProject(pkg = { name: 'demo', version: '1.0.0' }) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-doctor-'))
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2))
  return dir
}

const statusOf = (report, check) => report.find((c) => c.check === check)?.status
const detailOf = (report, check) => report.find((c) => c.check === check)

test('doctor on a bare project fails the required checks', () => {
  const dir = makeProject()
  try {
    const report = planDoctor(dir)
    assert.equal(statusOf(report, 'Azion UI catalog'), 'fail')
    assert.equal(statusOf(report, 'eslint config'), 'fail')
    assert.equal(statusOf(report, 'stylelint config'), 'fail')
    assert.equal(statusOf(report, 'azion-ui.css @source'), 'fail')
    assert.equal(statusOf(report, 'mcp server'), 'fail')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor warns when src/azion-ui.css does not keep the AI guidance files out of the scan', () => {
  const dir = makeProject()
  try {
    mkdirSync(join(dir, 'src'))
    writeFileSync(
      join(dir, 'src/azion-ui.css'),
      "@import '@aziontech/theme';\n@import './azion-ui.sources.css';\n@source not '../.claude';\n"
    )
    const warned = detailOf(planDoctor(dir), 'azion-ui.css @source not')
    assert.equal(warned.status, 'warn')
    assert.match(warned.detail, /\.agents, AGENTS\.md, CLAUDE\.md/)
    assert.match(warned.detail, /`@source not '\.\.\/AGENTS\.md';`/)
    writeFileSync(
      join(dir, 'src/azion-ui.css'),
      "@import './azion-ui.sources.css';\n@source not '../.agents';\n@source not '../AGENTS.md';\n@source not '../.claude';\n@source not '../CLAUDE.md';\n"
    )
    assert.equal(statusOf(planDoctor(dir), 'azion-ui.css @source not'), 'ok')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor fails a v5 .mcp.json that still runs the old package name', () => {
  const dir = makeProject()
  try {
    writeFileSync(
      join(dir, '.mcp.json'),
      JSON.stringify({
        mcpServers: {
          [LEGACY_MCP_SERVER_NAME]: { command: 'npx', args: LEGACY_MCP_SERVER_ARGS }
        }
      })
    )
    const report = planDoctor(dir)
    assert.equal(statusOf(report, 'mcp server'), 'fail')
    assert.match(detailOf(report, 'mcp server').detail, /@aziontech\/ui-mcp/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

const hasGit = !spawnSync('git', ['--version']).error

test(
  'doctor after init passes the config/mcp/husky/style checks',
  { skip: !hasGit && 'git is not installed' },
  () => {
    const dir = makeProject()
    try {
      spawnSync('git', ['init', '-q'], { cwd: dir })
      applyPlan(dir, planInit(dir, {}))
      const report = planDoctor(dir)
      assert.equal(statusOf(report, 'eslint config'), 'ok')
      assert.equal(statusOf(report, 'stylelint config'), 'ok')
      assert.equal(statusOf(report, 'azion-ui.css @source'), 'ok')
      assert.equal(statusOf(report, 'tailwind build'), 'ok')
      assert.equal(statusOf(report, 'mcp server'), 'ok')
      assert.equal(statusOf(report, 'husky prepare script'), 'ok')
      assert.equal(statusOf(report, 'pre-commit hook'), 'ok')
      // ui is not actually installed in the scratch project → catalog still fails.
      assert.equal(statusOf(report, 'Azion UI catalog'), 'fail')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
)

test('doctor does not warn about the git hooks init skipped outside a git repository', () => {
  const dir = makeProject()
  try {
    applyPlan(dir, planInit(dir, {}))
    const report = planDoctor(dir)
    assert.equal(statusOf(report, 'git hooks'), 'ok')
    assert.match(detailOf(report, 'git hooks').detail, /git init/)
    assert.equal(statusOf(report, 'husky prepare script'), undefined)
    assert.equal(statusOf(report, 'pre-commit hook'), undefined)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor accepts Tailwind through @tailwindcss/vite with no PostCSS config, as init plans it', () => {
  const dir = makeProject({
    name: 'demo',
    version: '1.0.0',
    devDependencies: { '@tailwindcss/vite': '^4.0.0', vite: '^7.0.0' }
  })
  try {
    applyPlan(dir, planInit(dir, {}))
    assert.equal(existsSync(join(dir, 'postcss.config.mjs')), false)
    const check = detailOf(planDoctor(dir), 'tailwind build')
    assert.equal(check.status, 'ok')
    assert.match(check.detail, /@tailwindcss\/vite/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor finds @tailwindcss/vite in vite.config when package.json does not list it', () => {
  const dir = makeProject()
  try {
    writeFileSync(
      join(dir, 'vite.config.ts'),
      "import tailwindcss from '@tailwindcss/vite'\nexport default { plugins: [tailwindcss()] }\n"
    )
    assert.equal(statusOf(planDoctor(dir), 'tailwind build'), 'ok')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor warns when Tailwind runs through both @tailwindcss/vite and PostCSS', () => {
  const dir = makeProject({
    name: 'demo',
    version: '1.0.0',
    devDependencies: { '@tailwindcss/vite': '^4.0.0' }
  })
  try {
    writeFileSync(
      join(dir, 'postcss.config.mjs'),
      "export default { plugins: { '@tailwindcss/postcss': {} } }\n"
    )
    const check = detailOf(planDoctor(dir), 'tailwind build')
    assert.equal(check.status, 'warn')
    assert.match(check.detail, /processed twice/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor warns when neither @tailwindcss/vite nor a Tailwind PostCSS config is present', () => {
  const dir = makeProject()
  try {
    assert.equal(statusOf(planDoctor(dir), 'tailwind build'), 'warn')
    writeFileSync(join(dir, 'postcss.config.mjs'), 'export default { plugins: {} }\n')
    assert.match(
      detailOf(planDoctor(dir), 'tailwind build').detail,
      /does not load @tailwindcss\/postcss/
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor resolves the catalog via AZION_UI_CATALOG_PATH', () => {
  const dir = makeProject()
  const catalog = join(dir, 'catalog.json')
  writeFileSync(
    catalog,
    JSON.stringify({ package: '@aziontech/ui', azionUiVersion: '1.2.3', imports: {} })
  )
  const prev = process.env.AZION_UI_CATALOG_PATH
  process.env.AZION_UI_CATALOG_PATH = catalog
  try {
    const report = planDoctor(dir)
    const c = report.find((x) => x.check === 'Azion UI catalog')
    assert.equal(c.status, 'ok')
    assert.match(c.detail, /1\.2\.3/)
  } finally {
    if (prev === undefined) delete process.env.AZION_UI_CATALOG_PATH
    else process.env.AZION_UI_CATALOG_PATH = prev
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor warns when a toolkit dependency is pinned as "latest" and reports installed version', () => {
  const dir = makeProject({
    name: 'demo',
    version: '1.0.0',
    dependencies: { '@aziontech/ui': 'latest' }
  })
  try {
    // Simulate the installed package so doctor can read its resolved version.
    const inst = join(dir, 'node_modules', '@aziontech', 'ui')
    mkdirSync(inst, { recursive: true })
    writeFileSync(
      join(inst, 'package.json'),
      JSON.stringify({ name: '@aziontech/ui', version: '2.5.0' })
    )

    const report = planDoctor(dir)
    const dep = report.find((c) => c.check === 'dependency versions')
    assert.ok(dep, 'expected a dependency-versions check')
    assert.equal(dep.status, 'warn')
    assert.match(dep.detail, /latest/)
    assert.match(dep.detail, /2\.5\.0/) // installed version surfaced
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor warns when @aziontech/icons is a dependency but not imported at the entry', () => {
  const dir = makeProject({
    name: 'demo',
    version: '1.0.0',
    dependencies: { '@aziontech/icons': 'latest' }
  })
  try {
    mkdirSync(join(dir, 'src'))
    writeFileSync(join(dir, 'src/main.ts'), "import { createApp } from 'vue'\n")
    let report = planDoctor(dir)
    assert.equal(statusOf(report, 'icons import'), 'warn')

    writeFileSync(join(dir, 'src/main.ts'), "import '@aziontech/icons'\n")
    report = planDoctor(dir)
    assert.equal(statusOf(report, 'icons import'), 'ok')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor flags toast usage with no wired region, and passes once wired', () => {
  const dir = makeProject()
  try {
    mkdirSync(join(dir, 'src/components'), { recursive: true })

    // No toast anywhere → the check does not even appear.
    writeFileSync(join(dir, 'src/main.ts'), "import { createApp } from 'vue'\n")
    assert.equal(statusOf(planDoctor(dir), 'toast setup'), undefined)

    // toast imported, no region wired → warn with the fix.
    writeFileSync(
      join(dir, 'src/components/save.ts'),
      "import { toast } from '@aziontech/ui/toast'\ntoast.success('Saved')\n"
    )
    const warned = planDoctor(dir).find((c) => c.check === 'toast setup')
    assert.equal(warned.status, 'warn')
    assert.match(warned.detail, /\.use\(ToastPlugin\)/)

    // Service wiring in the entry → ok.
    writeFileSync(
      join(dir, 'src/main.ts'),
      "import { ToastPlugin } from '@aziontech/ui/toast'\nimport { createApp } from 'vue'\ncreateApp({}).use(ToastPlugin).mount('#app')\n"
    )
    assert.equal(statusOf(planDoctor(dir), 'toast setup'), 'ok')

    // A manually mounted Toaster also counts.
    writeFileSync(join(dir, 'src/main.ts'), "import { createApp } from 'vue'\n")
    writeFileSync(
      join(dir, 'src/components/App.vue'),
      "<script setup>\nimport Toaster from '@aziontech/ui/toast-root'\n</script>\n<template>\n  <Toaster />\n</template>\n"
    )
    assert.equal(statusOf(planDoctor(dir), 'toast setup'), 'ok')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor reports a malformed .mcp.json as a failure, not a crash', () => {
  const dir = makeProject()
  try {
    writeFileSync(join(dir, '.mcp.json'), '{ not valid json')
    const report = planDoctor(dir)
    const mcp = report.find((c) => c.check === 'mcp server')
    assert.equal(mcp.status, 'fail')
    assert.match(mcp.detail, /not valid JSON/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor fails when a second theme copy is nested under ui or the theme misses the peer range', () => {
  const dir = makeProject({
    name: 'demo',
    version: '1.0.0',
    dependencies: { '@aziontech/ui': '^6.0.0', '@aziontech/theme': '^5.2.2' }
  })
  try {
    const nm = join(dir, 'node_modules', '@aziontech')
    mkdirSync(join(nm, 'ui', 'node_modules', '@aziontech', 'theme'), { recursive: true })
    mkdirSync(join(nm, 'theme'), { recursive: true })
    writeFileSync(
      join(nm, 'ui', 'package.json'),
      JSON.stringify({
        name: '@aziontech/ui',
        version: '6.0.0',
        peerDependencies: { '@aziontech/theme': '^5.2.2' }
      })
    )
    writeFileSync(
      join(nm, 'theme', 'package.json'),
      JSON.stringify({ name: '@aziontech/theme', version: '5.2.2' })
    )
    writeFileSync(
      join(nm, 'ui', 'node_modules', '@aziontech', 'theme', 'package.json'),
      JSON.stringify({ name: '@aziontech/theme', version: '4.3.1' })
    )
    let c = planDoctor(dir).find((x) => x.check === 'theme version')
    assert.equal(c.status, 'fail')
    assert.match(c.detail, /second copy/)
    rmSync(join(nm, 'ui', 'node_modules'), { recursive: true, force: true })
    c = planDoctor(dir).find((x) => x.check === 'theme version')
    assert.equal(c.status, 'ok')
    writeFileSync(
      join(nm, 'theme', 'package.json'),
      JSON.stringify({ name: '@aziontech/theme', version: '4.3.1' })
    )
    c = planDoctor(dir).find((x) => x.check === 'theme version')
    assert.equal(c.status, 'fail')
    assert.match(c.detail, /does not satisfy/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor warns when @aziontech/ui is installed and TypeScript is not', () => {
  const dir = makeProject()
  try {
    const ui = join(dir, 'node_modules/@aziontech/ui')
    mkdirSync(ui, { recursive: true })
    writeFileSync(
      join(ui, 'package.json'),
      JSON.stringify({ name: '@aziontech/ui', version: '5.13.0' })
    )
    const missing = detailOf(planDoctor(dir), 'typescript')
    assert.equal(missing.status, 'warn')
    assert.match(missing.detail, /npm i -D typescript@\^6/)
    const ts = join(dir, 'node_modules/typescript')
    mkdirSync(ts, { recursive: true })
    writeFileSync(
      join(ts, 'package.json'),
      JSON.stringify({ name: 'typescript', version: '6.0.3' })
    )
    assert.equal(statusOf(planDoctor(dir), 'typescript'), 'ok')
    writeFileSync(
      join(ui, 'package.json'),
      JSON.stringify({
        name: '@aziontech/ui',
        version: '6.0.0',
        peerDependencies: { typescript: '^6.0.2' }
      })
    )
    assert.equal(statusOf(planDoctor(dir), 'typescript'), 'ok')
    for (const version of ['5.9.3', '7.1.2']) {
      writeFileSync(join(ts, 'package.json'), JSON.stringify({ name: 'typescript', version }))
      const outside = detailOf(planDoctor(dir), 'typescript')
      assert.equal(outside.status, 'warn')
      assert.match(outside.detail, /supports \^6\.0\.2/)
      assert.match(outside.detail, /TypeScript 7 is supported when vue-tsc runs on it/)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('doctor reads packages hoisted to the workspace root', () => {
  const root = makeProject()
  const app = join(root, 'apps/web')
  const install = (dir, name, version, extra = {}) => {
    const target = join(dir, 'node_modules', name)
    mkdirSync(target, { recursive: true })
    writeFileSync(join(target, 'package.json'), JSON.stringify({ name, version, ...extra }))
    return target
  }
  try {
    mkdirSync(app, { recursive: true })
    writeFileSync(
      join(app, 'package.json'),
      JSON.stringify({
        name: 'web',
        dependencies: { '@aziontech/ui': '^6.0.0', '@aziontech/theme': '^5.2.2' },
        devDependencies: { 'vue-tsc': '^3.3.0' }
      })
    )
    install(root, 'vue', '3.5.20')
    install(root, 'tailwindcss', '4.1.2')
    install(root, 'vue-tsc', '3.4.1')
    install(root, '@aziontech/theme', '5.2.2')
    const ui = install(root, '@aziontech/ui', '6.0.0', {
      peerDependencies: { '@aziontech/theme': '^5.2.2' }
    })

    let report = planDoctor(app)
    assert.equal(statusOf(report, 'vue version'), 'ok')
    assert.equal(statusOf(report, 'tailwind version'), 'ok')
    assert.equal(statusOf(report, 'typescript'), 'warn')
    assert.equal(statusOf(report, 'theme version'), 'ok')
    assert.match(detailOf(report, 'vue-tsc version').detail, /3\.4\.1 installed/)
    assert.doesNotMatch(detailOf(report, 'dependency versions').detail, /not installed/)

    install(root, '@aziontech/theme', '4.3.1')
    report = planDoctor(app)
    assert.equal(statusOf(report, 'theme version'), 'fail')
    assert.match(detailOf(report, 'theme version').detail, /does not satisfy/)

    install(root, '@aziontech/theme', '5.2.2')
    install(ui, '@aziontech/theme', '4.3.1')
    assert.match(detailOf(planDoctor(app), 'theme version').detail, /second copy/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
