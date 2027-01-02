#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '../..')

const MUTATION = `mutation ($input: CreateCommitOnBranchInput!) {
  createCommitOnBranch(input: $input) { commit { oid url } }
}`

export function parseStatus(porcelain) {
  const additions = []
  const deletions = []
  const entries = porcelain.split('\0').filter(Boolean)
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index]
    const status = entry.slice(0, 2)
    const path = entry.slice(3)
    if (status.includes('R') || status.includes('C')) {
      const from = entries[++index]
      if (status.includes('R')) deletions.push(from)
    }
    if (status.includes('D')) deletions.push(path)
    else additions.push(path)
  }
  return { additions, deletions }
}

export function commitInput({ repo, branch, base, message, additions, deletions, read }) {
  const [headline, ...rest] = message.split('\n')
  return {
    branch: { repositoryNameWithOwner: repo, branchName: branch },
    expectedHeadOid: base,
    message: { headline, ...(rest.join('\n').trim() ? { body: rest.join('\n').trim() } : {}) },
    fileChanges: {
      additions: additions.map((path) => ({ path, contents: read(path).toString('base64') })),
      deletions: deletions.map((path) => ({ path }))
    }
  }
}

export function parseArgs(argv) {
  const value = (flag) => {
    const index = argv.indexOf(flag)
    return index >= 0 ? argv[index + 1] : undefined
  }
  return {
    repo: value('--repo') ?? process.env.GITHUB_REPOSITORY,
    branch: value('--branch'),
    base: value('--base'),
    message: value('--message'),
    dryRun: argv.includes('--dry-run')
  }
}

const git = (args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })

const gh = (args) =>
  execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })

function pointBranch(repo, branch, sha) {
  try {
    gh([
      'api',
      '--method',
      'PATCH',
      `repos/${repo}/git/refs/heads/${branch}`,
      '-f',
      `sha=${sha}`,
      '-F',
      'force=true'
    ])
  } catch {
    gh([
      'api',
      '--method',
      'POST',
      `repos/${repo}/git/refs`,
      '-f',
      `ref=refs/heads/${branch}`,
      '-f',
      `sha=${sha}`
    ])
  }
}

export function main(argv) {
  const options = parseArgs(argv)
  if (!options.repo || !options.branch || !options.message) {
    console.error(
      'Usage: node contributing/scripts/push-signed-commit.mjs --branch <name> --message <text> [--base <sha>] [--repo owner/name] [--dry-run]'
    )
    return 1
  }
  const base = options.base ?? git(['rev-parse', 'HEAD']).trim()
  const { additions, deletions } = parseStatus(
    git(['status', '--porcelain', '-z', '--untracked-files=all'])
  )
  if (!additions.length && !deletions.length) {
    console.log('Nothing to commit.')
    return 0
  }
  const input = commitInput({
    ...options,
    base,
    additions: additions.filter((path) => existsSync(join(ROOT, path))),
    deletions,
    read: (path) => readFileSync(join(ROOT, path))
  })
  if (options.dryRun) {
    console.log(
      JSON.stringify(
        {
          branch: options.branch,
          base,
          additions: input.fileChanges.additions.map((file) => file.path),
          deletions
        },
        null,
        2
      )
    )
    return 0
  }
  pointBranch(options.repo, options.branch, base)
  const dir = mkdtempSync(join(tmpdir(), 'push-signed-commit-'))
  try {
    const payload = join(dir, 'payload.json')
    writeFileSync(payload, JSON.stringify({ query: MUTATION, variables: { input } }))
    const result = JSON.parse(gh(['api', 'graphql', '--input', payload]))
    const commit = result.data?.createCommitOnBranch?.commit
    if (!commit) throw new Error(JSON.stringify(result.errors ?? result))
    console.log(`Committed ${commit.oid} on ${options.branch}: ${commit.url}`)
    return 0
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)))
