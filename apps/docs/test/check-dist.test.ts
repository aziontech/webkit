import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const { distProblems } = await import('../scripts/check-dist.mjs')

function dist(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'docs-dist-'))
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, '..'), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  return dir
}

test('a clean build passes', () => {
  const dir = dist({
    'index.html': '<link rel="stylesheet" href="/_app/main.css"><p>Docs</p>',
    '_app/main.css': 'body{}'
  })
  try {
    assert.deepEqual(distProblems(dir, { repo: '/build/host/repo' }), [])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('build files, host paths, a doubled stylesheet and an oversized page fail', () => {
  const dir = dist({
    '.vite/ssr-manifest.json': '{}',
    '_app/app.js.map': '{}',
    '.env.local': 'TOKEN=1',
    '_app/app.js': 'import "/build/host/repo/src/main.ts"',
    'big/index.html': 'x'.repeat(120),
    'twice/index.html':
      '<link rel="stylesheet" href="/_app/main.css"><link rel="stylesheet" href="/_app/main.css">'
  })
  try {
    const problems = distProblems(dir, { repo: '/build/host/repo', pageBudget: 100 }).join('\n')
    assert.match(problems, /^\.vite: a build file/m)
    assert.match(problems, /^_app\/app\.js\.map: a build file/m)
    assert.match(problems, /^\.env\.local: a build file/m)
    assert.match(problems, /^_app\/app\.js: holds the build host path/m)
    assert.match(problems, /^big\/index\.html: 120 bytes, over the 100 page budget/m)
    assert.match(problems, /^twice\/index\.html: links \/_app\/main\.css twice/m)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('a page whose last utility sheet misses a class an earlier sheet defines fails', () => {
  const BANNER = '/*! tailwindcss v4.3.3 | MIT License | https://tailwindcss.com */'
  const links = (...sheets: string[]) =>
    sheets.map((href) => `<link rel="stylesheet" href="/_app/${href}">`).join('')
  const dir = dist({
    '_app/main.css': `${BANNER}.az{font-family:icons}`,
    '_app/shell.css': `${BANNER}.grid-cols-1{x:1}@media (min-width:48rem){.md\\:grid-cols-2{x:2}}`,
    '_app/frame.css': `${BANNER}.grid-cols-1{x:1}.\\32xl\\:p-4{x:3}`,
    '_app/page.css': `${BANNER}.grid-cols-1{x:1}@media (min-width:48rem){.md\\:grid-cols-2{x:2}}.\\32xl\\:p-4{x:3}`,
    'broken/index.html': `${links('main.css', 'shell.css', 'frame.css')}<div class="az grid-cols-1 md:grid-cols-2 2xl:p-4">`,
    'covered/index.html': `${links('main.css', 'shell.css', 'page.css')}<div class="az grid-cols-1 md:grid-cols-2 2xl:p-4">`,
    'shell/index.html': `${links('main.css', 'shell.css')}<div class="az md:grid-cols-2">`
  })
  try {
    const problems = distProblems(dir, { repo: '/build/host/repo' })
    assert.equal(problems.length, 1, problems.join('\n'))
    assert.match(
      problems[0],
      /^broken\/index\.html: renders 1 class\(es\) its last utility sheet \/_app\/frame\.css does not define.*\(md:grid-cols-2\)$/
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('a route sheet whose marker is not its last top-level style rule fails (R1-F15-1)', () => {
  const marker = '[data-docs-route-sheet="examples/button"]{--docs-route-sheet:1}'
  const dir = dist({
    '_app/good.css': `@layer utilities{.p-4{x:1}}.a\\{b{x:1}${marker}@property --x{syntax:"*";inherits:false}@keyframes spin{to{x:1}}`,
    '_app/late.css': `${marker}.after{content:"}"}`,
    '_app/plain.css': '.p-4{x:1}'
  })
  try {
    assert.deepEqual(distProblems(dir, { repo: '/build/host/repo' }), [
      '_app/late.css: its route sheet marker is not its last top-level style rule, so useRouteSheet cannot find it'
    ])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
