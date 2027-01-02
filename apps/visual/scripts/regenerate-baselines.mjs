#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const WORKFLOW = join(ROOT, '.github/workflows/visual-baselines.yml')
const BASELINES = join(ROOT, 'apps/visual/baselines')
const REVIEW = join(ROOT, 'apps/visual/baseline-review')
const BUILDS = ['apps/docs/dist/index.html', 'apps/demos/dist/index.html']

export function workflowImage(text) {
  const match = text.match(/^\s*image:\s*(mcr\.microsoft\.com\/playwright:\S+)\s*$/m)
  if (!match) throw new Error(`no Playwright image in ${WORKFLOW}`)
  return match[1]
}

export function dockerArgs({ image, root, grep, all, uid, gid }) {
  const user =
    uid === undefined || uid === 0 ? [] : ['--user', `${uid}:${gid ?? uid}`, '-e', 'HOME=/tmp']
  return [
    'run',
    '--rm',
    '--ipc=host',
    ...user,
    '-e',
    'CI=1',
    '-v',
    `${root}:/w`,
    '-w',
    '/w/apps/visual',
    image,
    'npx',
    'playwright',
    'test',
    `--update-snapshots=${all ? 'all' : 'changed'}`,
    ...(grep ? ['--grep', grep] : [])
  ]
}

export function changedBaselines(porcelain) {
  const groups = { added: [], modified: [], removed: [] }
  for (const line of porcelain.split('\n').filter(Boolean)) {
    const code = line.slice(0, 2).trim()
    const file = line.slice(3)
    if (code === '??' || code === 'A') groups.added.push(file)
    else if (code === 'D') groups.removed.push(file)
    else groups.modified.push(file)
  }
  return groups
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options })
  if (result.error) throw result.error
  return result.status ?? 1
}

async function main() {
  const { values } = parseArgs({
    options: {
      grep: { type: 'string', default: '' },
      all: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false }
    }
  })
  const image = workflowImage(readFileSync(WORKFLOW, 'utf-8'))
  const args = dockerArgs({
    image,
    root: ROOT,
    grep: values.grep,
    all: values.all,
    uid: process.getuid?.(),
    gid: process.getgid?.()
  })
  if (values['dry-run']) {
    console.log(['docker', ...args].join(' '))
    return 0
  }
  const missing = BUILDS.filter((file) => !existsSync(join(ROOT, file)))
  if (missing.length) {
    console.error(
      `Missing ${missing.join(', ')}: run \`pnpm build:docs && pnpm build:demos\` first.`
    )
    return 1
  }
  const before = mkdtempSync(join(tmpdir(), 'azion-ui-baselines-'))
  cpSync(BASELINES, join(before, 'baselines'), { recursive: true })
  try {
    const status = run('docker', args)
    rmSync(REVIEW, { recursive: true, force: true })
    run(process.execPath, [
      join(ROOT, 'apps/visual/scripts/review-baselines.mjs'),
      '--before',
      join(before, 'baselines'),
      '--after',
      BASELINES,
      '--out',
      REVIEW,
      '--title',
      'Regenerated visual baselines (local container)'
    ])
    const porcelain = spawnSync(
      'git',
      ['status', '--porcelain', '--untracked-files=all', 'apps/visual/baselines'],
      { cwd: ROOT, encoding: 'utf-8' }
    ).stdout
    const groups = changedBaselines(porcelain)
    for (const [name, files] of Object.entries(groups)) {
      console.log(`\n${name[0].toUpperCase()}${name.slice(1)} (${files.length})`)
      for (const file of files.slice(0, 50)) console.log(`- ${file}`)
      if (files.length > 50) console.log(`and ${files.length - 50} more`)
    }
    console.log(`\nImage: ${image}\nReview page: ${join(REVIEW, 'index.html')}`)
    return status
  } finally {
    rmSync(before, { recursive: true, force: true })
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exit(await main())
}
