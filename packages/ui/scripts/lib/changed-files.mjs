import { execFileSync } from 'node:child_process'

import { REPO_ROOT, resolveBase } from './base-ref.mjs'

const git = (args) =>
  execFileSync('git', args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 256 * 1024 * 1024
  })

const nul = (text) => text.split('\0').filter(Boolean)

export function changedFiles({ against = null } = {}) {
  const base = resolveBase(against ? { against } : {})
  if (!base) return null
  const compare = (filter) =>
    nul(git(['diff', '--name-only', '-z', '--no-renames', `--diff-filter=${filter}`, base.commit]))
  const untracked = nul(git(['ls-files', '--others', '--exclude-standard', '-z']))
  const written = [...new Set([...compare('AM'), ...untracked])].sort()
  return {
    base,
    written,
    paths: [...new Set([...written, ...compare('D')])].sort(),
    messages: nul(git(['log', '--format=%B%x00', `${base.commit}..HEAD`])).map((m) => m.trim())
  }
}
