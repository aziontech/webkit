import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const REPO = resolve(fileURLToPath(new URL('../../../..', import.meta.url)))
const REVIEW_FOLDERS = ['packages/ui/docs/reviews', 'contributing/docs/reviews']
const TEXT = /(?:\.(?:md|mjs|js|ts|vue|ya?ml)|\.gitattributes)$/

const isReader = (path) =>
  TEXT.test(path) &&
  !REVIEW_FOLDERS.some((folder) => path.startsWith(`${folder}/`)) &&
  path !== 'contributing/docs/DECISIONS.md' &&
  !path.endsWith('CHANGELOG.md') &&
  !path.startsWith('packages/ui/llms/')

export function unreadReviews(reviews, texts) {
  return reviews.filter((path) => !texts.some((text) => text.includes(`reviews/${path}`)))
}

const reviews = REVIEW_FOLDERS.filter((folder) => existsSync(join(REPO, folder))).flatMap(
  (folder) =>
    readdirSync(join(REPO, folder), { recursive: true })
      .map(String)
      .filter((path) => statSync(join(REPO, folder, path)).isFile())
)

const readers = execFileSync(
  'git',
  ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
  {
    cwd: REPO,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024
  }
)
  .split('\0')
  .filter((path) => path && isReader(path) && basename(path) !== basename(import.meta.url))
  .filter((path) => existsSync(join(REPO, path)))
  .map((path) => readFileSync(join(REPO, path), 'utf8'))

test('every review file has a reader: a script, a gate, a guide, a page or an open ROADMAP row', () => {
  assert.deepEqual(
    unreadReviews(reviews, readers),
    [],
    'nothing reads these reviews: move what is still true to the rule or doc that owns it and delete them (contributing/rules/authoring-docs.md, "A review ends in its owner")'
  )
})

test('the check reports a review no file names', () => {
  const texts = ['see `packages/ui/docs/reviews/kept.md`', 'old.md is a common name']
  assert.deepEqual(unreadReviews(['kept.md', 'old.md', 'kit/run.mjs'], texts), [
    'old.md',
    'kit/run.mjs'
  ])
})
