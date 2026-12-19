import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
export const RELEASE_BRANCH = 'feat/webkit-ai-ready'
export const MAIN_BRANCH = 'main'
const RELEASE_BASE = `origin/${RELEASE_BRANCH}`
const MAIN_BASE = `origin/${MAIN_BRANCH}`

const git = (args) =>
  execFileSync('git', args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 256 * 1024 * 1024
  })

const succeeds = (args) => {
  try {
    git(args)
    return true
  } catch {
    return false
  }
}

export function releaseBaseOpen({
  exists = (ref) => succeeds(['rev-parse', '--verify', '--quiet', ref]),
  merged = (ref) => succeeds(['merge-base', '--is-ancestor', ref, MAIN_BASE])
} = {}) {
  return exists(RELEASE_BASE) && !merged(RELEASE_BASE)
}

export function baseBranch({ releaseOpen = releaseBaseOpen } = {}) {
  return releaseOpen() ? RELEASE_BRANCH : MAIN_BRANCH
}

export const BASE_BRANCH = baseBranch()

export function baseCandidates({
  against = null,
  env = process.env,
  releaseOpen = releaseBaseOpen
} = {}) {
  if (against) return [against]
  const out = []
  if (env.GITHUB_BASE_REF) out.push(`origin/${env.GITHUB_BASE_REF}`, env.GITHUB_BASE_REF)
  if (releaseOpen()) out.push(RELEASE_BASE)
  out.push(MAIN_BASE)
  return out
}

export function resolveBase(opts = {}) {
  for (const ref of baseCandidates(opts)) {
    let mergeBase = ''
    try {
      mergeBase = git(['merge-base', 'HEAD', ref]).trim()
    } catch {
      mergeBase = ''
    }
    if (mergeBase) return { ref, commit: mergeBase }
  }
  if (opts.against) return { ref: opts.against, commit: opts.against }
  return null
}

export function showAtBase(base, repoPath) {
  try {
    return git(['show', `${base.commit}:${repoPath}`])
  } catch {
    return null
  }
}

export function listAtBase(base, repoDir) {
  try {
    return git(['ls-tree', '--name-only', `${base.commit}:${repoDir}`])
      .split('\n')
      .filter(Boolean)
  } catch {
    return []
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.stdout.write(`${BASE_BRANCH}\n`)
}
