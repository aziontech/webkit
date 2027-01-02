import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const UI = 'packages/ui/'
const TEST = /\.test\.ts$/

export function testsForChanges(changed, { components, exists }) {
  const tests = new Set()
  const add = (path) => {
    if (exists(path)) tests.add(path)
  }
  const addComponent = (dir) => {
    if (!dir) return
    const name = dir.split('/').pop()
    add(`${dir}/${name}.test.ts`)
  }
  for (const file of changed) {
    if (!file.startsWith(UI)) continue
    const path = file.slice(UI.length)
    const parts = path.split('/')
    if (
      TEST.test(path) &&
      (path.startsWith('src/components/') || path.startsWith('src/test/blocks/'))
    ) {
      add(path)
    }
    if (parts[0] === 'src' && parts[1] === 'components' && parts.length > 4) {
      addComponent(`src/components/${parts[2]}/${parts[3]}`)
    } else if (parts[0] === 'examples' && parts.length > 2) {
      addComponent(components.get(parts[1]))
    } else if (parts[0] === 'blocks' && parts.length > 3) {
      add(`src/test/blocks/${parts[1]}/${parts[2]}.test.ts`)
      add(`src/test/blocks/${parts[1]}.test.ts`)
    }
  }
  return [...tests].sort()
}

export function componentDirs(pkgDir) {
  const dirs = new Map()
  const root = join(pkgDir, 'src/components')
  if (!existsSync(root)) return dirs
  for (const category of readdirSync(root, { withFileTypes: true })) {
    if (!category.isDirectory()) continue
    for (const entry of readdirSync(join(root, category.name), { withFileTypes: true })) {
      if (entry.isDirectory()) dirs.set(entry.name, `src/components/${category.name}/${entry.name}`)
    }
  }
  return dirs
}

export function changedFiles(repoRoot, baseCommit) {
  const git = (args) =>
    execFileSync('git', args, {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 256 * 1024 * 1024
    })
  const list = (text) => text.split('\0').filter(Boolean)
  return [
    ...new Set([
      ...list(git(['diff', '--name-only', '-z', baseCommit, '--', 'packages/ui'])),
      ...list(git(['ls-files', '-o', '--exclude-standard', '-z', '--', 'packages/ui']))
    ])
  ]
}
