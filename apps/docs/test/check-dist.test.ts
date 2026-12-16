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

test('a link to a removed language page fails, and other paths pass', () => {
  const dir = dist({
    'index.html': '<a href="/pt-BR/components">x</a><a href="/es">y</a><a href="/essentials">z</a>',
    'llms.txt': '[Docs](https://design.azion.com/es/foundations)',
    'ok.html': '<a href="https://vendor.example.com/es/docs">x</a>'
  })
  try {
    assert.deepEqual(distProblems(dir, { repo: '/build/host/repo' }).sort(), [
      'index.html: links /es, and the site is English only',
      'index.html: links /pt-BR/components, and the site is English only',
      'llms.txt: links https://design.azion.com/es/foundations, and the site is English only'
    ])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
