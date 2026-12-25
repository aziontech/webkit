import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

export function packageBin(name, { from = process.cwd(), bin = name } = {}) {
  try {
    const require = createRequire(join(from, 'package.json'))
    const manifest = require.resolve(`${name}/package.json`)
    const { bin: bins } = JSON.parse(readFileSync(manifest, 'utf8'))
    const entry = typeof bins === 'string' ? bins : bins?.[bin]
    return entry ? join(dirname(manifest), entry) : null
  } catch {
    return null
  }
}

export function nodeCommand(name, args, options = {}) {
  if (name === 'node') return [process.execPath, args]
  const entry = packageBin(name, options)
  return entry ? [process.execPath, [entry, ...args]] : [name, args]
}
