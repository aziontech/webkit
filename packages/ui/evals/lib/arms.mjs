import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const ARMS = ['before', 'now', 'none']

export const DOC_FOLDERS = ['skills', 'rules', 'agents', 'fragments']
const PACKAGE_DOCS = [
  ...DOC_FOLDERS,
  'llms',
  'docs',
  'README.md',
  'MIGRATION_V6.md',
  'CHANGELOG.md'
]
const APP_DOCS = ['AGENTS.md', 'CLAUDE.md', '.agents', '.claude']

const packageDir = (app) => join(app, 'node_modules/@aziontech/ui')

export function removeDocs(app) {
  for (const name of PACKAGE_DOCS) {
    rmSync(join(packageDir(app), name), { recursive: true, force: true })
  }
  for (const name of APP_DOCS) rmSync(join(app, name), { recursive: true, force: true })
}

export function installDocs(app, docsRoot) {
  removeDocs(app)
  for (const name of DOC_FOLDERS) {
    cpSync(join(docsRoot, name), join(packageDir(app), name), { recursive: true })
  }
  for (const name of ['llms', 'docs', 'README.md']) {
    const from = join(docsRoot, 'packages/ui', name)
    if (existsSync(from)) cpSync(from, join(packageDir(app), name), { recursive: true })
  }
}

export function projectInstructions(app) {
  const file = join(app, 'AGENTS.md')
  return existsSync(file)
    ? `Project instructions, from AGENTS.md in the project root:\n\n${readFileSync(file, 'utf8')}`
    : ''
}

export function writeJson(file, value) {
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`)
}
