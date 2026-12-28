import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const PACKAGES = join(dirname(fileURLToPath(import.meta.url)), '../../..')
const PUBLISHED = ['ui', 'ui-mcp', 'theme', 'icons']

function packedFiles(dir) {
  const [pack] = JSON.parse(
    execFileSync('npm', ['pack', '--dry-run', '--ignore-scripts', '--json'], {
      cwd: dir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 64 * 1024 * 1024
    })
  )
  return pack.files.map((file) => file.path)
}

const packs = Object.fromEntries(PUBLISHED.map((name) => [name, packedFiles(join(PACKAGES, name))]))

for (const name of PUBLISHED) {
  test(`@aziontech/${name} ships the MIT license text its package.json declares`, () => {
    const dir = join(PACKAGES, name)
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf-8'))
    assert.equal(manifest.license, 'MIT')
    assert.match(
      readFileSync(join(dir, 'LICENSE'), 'utf-8'),
      /MIT License[\s\S]*Azion Technologies/
    )
    assert.ok(packs[name].includes('LICENSE'), `npm pack of @aziontech/${name} lists no LICENSE`)
  })
}

test('no package ships the maintainer notes that sit beside its source', () => {
  const notes = PUBLISHED.flatMap((name) =>
    packs[name].filter((file) => /^src\/.*\.md$/.test(file)).map((file) => `${name}/${file}`)
  )
  assert.deepEqual(notes, [])
})

test('the packages with third-party marks ship their notice, with no internal note in it', () => {
  for (const name of ['ui', 'icons']) {
    assert.ok(packs[name].includes('THIRD_PARTY_NOTICES.md'), `${name} ships no notice`)
    const notice = readFileSync(join(PACKAGES, name, 'THIRD_PARTY_NOTICES.md'), 'utf-8')
    assert.doesNotMatch(notice, /consent|decision|\b[A-Z][A-Z0-9]*-[A-Z]+-\d+\b|contributing\//i)
  }
})
