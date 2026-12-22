import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

export function packageDir(projectDir, name) {
  let dir = resolve(projectDir)
  for (;;) {
    const candidate = join(dir, 'node_modules', name)
    if (existsSync(join(candidate, 'package.json'))) return candidate
    const parent = dirname(dir)
    if (parent === dir) return null
    dir = parent
  }
}
