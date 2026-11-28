import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const LYCHEE_VERSION = '0.24.2'
export const LYCHEE_SHA256 = '73657a111819a30c47c08352896796f23d64e4eb2b3ed39b6d32149241566fc5'
const ASSET = 'lychee-x86_64-unknown-linux-musl'
const CACHE = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../node_modules/.cache/lychee',
  LYCHEE_VERSION
)

function onPath() {
  const run = spawnSync('lychee', ['--version'], { encoding: 'utf8' })
  return run.status === 0 && run.stdout.includes(LYCHEE_VERSION) ? 'lychee' : null
}

export async function lycheeBinary() {
  const found = onPath()
  if (found) return found
  const bin = join(CACHE, 'lychee')
  if (existsSync(bin)) return bin
  if (process.platform !== 'linux' || process.arch !== 'x64') {
    throw new Error(`install lychee ${LYCHEE_VERSION} and put it on PATH`)
  }
  const url = `https://github.com/lycheeverse/lychee/releases/download/lychee-v${LYCHEE_VERSION}/${ASSET}.tar.gz`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`download of ${url} answered ${response.status}`)
  const archive = Buffer.from(await response.arrayBuffer())
  const digest = createHash('sha256').update(archive).digest('hex')
  if (digest !== LYCHEE_SHA256)
    throw new Error(`lychee archive checksum ${digest} is not the pinned one`)
  mkdirSync(CACHE, { recursive: true })
  const tarball = join(CACHE, `${ASSET}.tar.gz`)
  writeFileSync(tarball, archive)
  const untar = spawnSync('tar', [
    '-xzf',
    tarball,
    '-C',
    CACHE,
    '--strip-components=1',
    `${ASSET}/lychee`
  ])
  if (untar.status !== 0) throw new Error('could not unpack the lychee archive')
  chmodSync(bin, 0o755)
  return bin
}
