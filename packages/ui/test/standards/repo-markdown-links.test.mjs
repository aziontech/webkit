import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readFileSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const REPO = fileURLToPath(new URL('../../../../', import.meta.url))
const DERIVED = ['packages/ui/llms/', 'packages/ui/catalog/', 'apps/demos/src/blocks/']
const LINK = /\]\(<?((?![a-z][\w+.-]*:|[#/])[^)\s>]+)>?(?:\s+"[^"]*")?\)/gi

const withoutCode = (text) =>
  text
    .replace(/^( *)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2`*$/gm, '')
    .replace(/(`+)(?!`)[\s\S]*?[^`]\1(?!`)/g, (span) => (span.includes('](') ? '' : span))

const relativeLinks = (text) => [...withoutCode(text).matchAll(LINK)].map((match) => match[1])

const deadLinks = (file, text, exists) =>
  relativeLinks(text).filter(
    (link) => !exists(normalize(join(dirname(file), decodeURI(link.split(/[#?]/)[0]))))
  )

test('every relative link in a Markdown file of the repository opens a file', () => {
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '*.md'], {
    cwd: REPO,
    encoding: 'utf8'
  })
    .split('\n')
    .filter((file) => file && existsSync(join(REPO, file)) && lstatSync(join(REPO, file)).isFile())
    .filter((file) => !DERIVED.some((folder) => file.startsWith(folder)))
  assert.ok(files.length > 200)
  const dead = files.flatMap((file) =>
    deadLinks(file, readFileSync(join(REPO, file), 'utf8'), (path) =>
      existsSync(join(REPO, path))
    ).map((link) => `${file} → ${link}`)
  )
  assert.deepEqual(dead, [])
})

test('the link check sees a dead link and skips code, anchors and web links', () => {
  const exists = (path) => path === 'docs/a.md' || path === 'LICENSE'
  assert.deepEqual(deadLinks('docs/b.md', '[a](./a.md#top) [l](../LICENSE)', exists), [])
  assert.deepEqual(deadLinks('docs/b.md', '[l](LICENSE)', exists), ['LICENSE'])
  assert.deepEqual(
    deadLinks('docs/b.md', '`[x](gone.md)` [y](#z) [w](https://example.com)', exists),
    []
  )
  assert.deepEqual(deadLinks('docs/b.md', '```md\n[x](gone.md)\n```\n', exists), [])
})
