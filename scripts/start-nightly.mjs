#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process'

const REPO = 'aziontech/webkit'
const SOURCE = 'feat/webkit-ai-ready'
const NIGHTLY = 'nightly'

const gh = (...args) =>
  execFileSync('gh', ['api', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

const headOf = (branch) => {
  try {
    return JSON.parse(gh(`repos/${REPO}/git/ref/heads/${branch}`)).object.sha
  } catch {
    return null
  }
}

const sha = headOf(SOURCE)
if (!sha) throw new Error(`${SOURCE} is gone: the night runs on its schedule from main now`)

const last = headOf(NIGHTLY)
if (last === sha) {
  console.log(`The night already ran on ${sha.slice(0, 8)}`)
} else {
  if (last) {
    gh(
      '-X',
      'PATCH',
      `repos/${REPO}/git/refs/heads/${NIGHTLY}`,
      '-f',
      `sha=${sha}`,
      '-F',
      'force=true'
    )
  } else {
    gh(
      '-X',
      'POST',
      `repos/${REPO}/git/refs`,
      '-f',
      `ref=refs/heads/${NIGHTLY}`,
      '-f',
      `sha=${sha}`
    )
  }
  console.log(`Started the night on ${sha.slice(0, 8)}`)
}

const cleaned = spawnSync(process.execPath, ['apps/docs/scripts/deploy.mjs', '--clean'], {
  cwd: new URL('..', import.meta.url),
  encoding: 'utf8'
})
console.log(`${cleaned.stdout}${cleaned.stderr}`.trim())
if (cleaned.status !== 0) process.exitCode = 1
