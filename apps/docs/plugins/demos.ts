import { cpSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const DEMOS_PATH = 'demos'

const DEMOS_BUILD = fileURLToPath(new URL('../../demos/dist-docs', import.meta.url))
const DIST_DIR = fileURLToPath(new URL('../dist', import.meta.url))

export function copyDemos(dist = DIST_DIR, build = DEMOS_BUILD): boolean {
  if (!existsSync(join(build, 'index.html'))) return false
  const target = join(dist, DEMOS_PATH)
  rmSync(target, { recursive: true, force: true })
  cpSync(build, target, { recursive: true })
  return true
}
