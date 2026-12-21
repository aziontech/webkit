import assert from 'node:assert/strict'
import { readFileSync, realpathSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { test } from 'node:test'

import {
  APP,
  AZION_UI,
  packageContent,
  REPO,
  REPO_CONTENT,
  THEME,
  UNSHIPPED_PACKAGE_CONTENT,
  walk
} from '../plugins/paths.ts'

const PACKAGES = join(REPO, 'packages')
const LIBRARIES = ['@aziontech/ui', '@aziontech/theme', '@aziontech/icons']
const PATHS = join(APP, 'plugins/paths.ts')
const CODE = /\.(vue|[cm]?[jt]s|css)$/

const runtimeFiles = () => [
  ...walk(join(APP, 'src'), (name) => CODE.test(name)),
  ...walk(join(APP, 'plugins'), (name) => CODE.test(name)),
  join(APP, 'vite.config.ts')
]

const where = (file: string, text: string, index: number) =>
  `${relative(APP, file)}:${text.slice(0, index).split('\n').length}`

const QUOTED = /(['"`])((?:\.\.?\/)[^'"`\n]*)\1/g
const REPO_JOIN = /\b(?:join|resolve)\(\s*REPO\s*,/g
const RAW_PACKAGE_JOIN = /\bjoin\(\s*(?:AZION_UI|THEME)\s*,\s*['"`]/g
const PACKAGE_READ = /\bpackageContent\(\s*(AZION_UI|THEME)\s*,\s*['"]([^'"]+)['"]\s*\)/g
const SPECIFIER =
  /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|@import\s+|@reference\s+)(['"])(@aziontech\/(?:ui|theme|icons)(?:\/[^'"?]*)?)(?:\?[^'"]*)?\1/g

function landing(file: string, path: string): string {
  const plain = path.split('?')[0]?.split(/[*{]/)[0] ?? ''
  return resolve(dirname(file), plain)
}

function boundaryFindings(
  sources = runtimeFiles().map((file) => ({ file, text: readFileSync(file, 'utf8') }))
): string[] {
  const findings: string[] = []
  for (const { file, text } of sources) {
    for (const match of text.matchAll(QUOTED)) {
      const target = landing(file, match[2] ?? '')
      if (target === APP || target.startsWith(APP + sep)) continue
      const at = where(file, text, match.index)
      if (target === PACKAGES || target.startsWith(PACKAGES + sep)) {
        findings.push(`${at} reaches into packages/ by path: ${match[2]}`)
        continue
      }
      const repoPath = relative(REPO, target).split(sep).join('/')
      const allowed = REPO_CONTENT.some(
        (entry) => `${repoPath}/` === entry || repoPath === entry || repoPath.startsWith(entry)
      )
      if (!allowed) findings.push(`${at} reads ${repoPath} outside the REPO_CONTENT allowlist`)
    }
    for (const match of file === PATHS ? [] : text.matchAll(REPO_JOIN))
      findings.push(`${where(file, text, match.index)} joins a path to REPO: use repoContent()`)
    for (const match of text.matchAll(RAW_PACKAGE_JOIN))
      findings.push(
        `${where(file, text, match.index)} joins a literal path to a package root: use packageContent()`
      )
    for (const match of text.matchAll(PACKAGE_READ)) {
      try {
        packageContent(match[1] === 'THEME' ? THEME : AZION_UI, match[2] ?? '')
      } catch (error) {
        findings.push(`${where(file, text, match.index)} ${(error as Error).message}`)
      }
    }
    for (const match of text.matchAll(SPECIFIER)) {
      const specifier = match[2] ?? ''
      if (!exported(specifier))
        findings.push(`${where(file, text, match.index)} imports ${specifier}, not in its exports`)
    }
  }
  return findings
}

const exportsOf = new Map<string, string[]>()

function exported(specifier: string): boolean {
  const name = LIBRARIES.find(
    (library) => specifier === library || specifier.startsWith(`${library}/`)
  )
  if (!name) return false
  if (!exportsOf.has(name)) {
    const manifest = JSON.parse(
      readFileSync(join(APP, 'node_modules', name, 'package.json'), 'utf8')
    ) as {
      exports?: Record<string, unknown>
    }
    exportsOf.set(name, Object.keys(manifest.exports ?? {}))
  }
  const subpath = `.${specifier.slice(name.length)}`
  return (exportsOf.get(name) ?? []).some((key) =>
    key.includes('*')
      ? subpath.startsWith(key.slice(0, key.indexOf('*'))) &&
        subpath.endsWith(key.slice(key.indexOf('*') + 1))
      : key === subpath
  )
}

test('the docs site reaches Azion UI only through its public exports and its installed root', () => {
  assert.deepEqual(boundaryFindings(), [])
})

test('the check catches a path into packages/, a private specifier and an unlisted repository read', () => {
  const file = join(APP, 'src/lib/probe.ts')
  const findings = boundaryFindings([
    {
      file,
      text: [
        "import AuthSignIn from '../../../../packages/ui/blocks/auth/auth-sign-in/auth-sign-in.vue'",
        "import Button from '@aziontech/ui/src/components/action/button/button.vue'",
        "import { previewPair } from '@aziontech/theme/src/tokens/contrast-pairs.js'",
        "import notes from '../../../../ROADMAP.md?raw'",
        "const file = join(REPO, 'packages/ui/README.md')",
        "const tokens = join(THEME, 'src/tokens/semantic/spacing.js')",
        "const tool = packageContent(AZION_UI, 'scripts/build-llms.mjs')",
        "import Link from '@aziontech/ui/link'",
        "import rules from '../../../../rules/azion-ui-tokens.md?raw'",
        "import sheet from '../styles/main.css'"
      ].join('\n')
    }
  ])
  assert.deepEqual(
    findings.map((finding) => finding.replace(/^src\/lib\/probe\.ts:(\d+) .*$/, '$1')).sort(),
    ['1', '2', '3', '4', '5', '6', '7']
  )
})

test('the repository reads are one short, named allowlist', () => {
  assert.deepEqual(
    [...REPO_CONTENT],
    [
      '.specs/',
      'skills/',
      'rules/',
      'contributing/docs/BUILD_GUIDE.md',
      'assets/fonts/proto-mono/',
      'apps/demos/dist-docs/',
      'apps/demos/flows.json',
      'apps/demos/src/pages/'
    ]
  )
  assert.deepEqual([...UNSHIPPED_PACKAGE_CONTENT], ['docs/reviews/'])
})

test('in the workspace the package roots are the library folders, so the dev server watches the same files', () => {
  assert.equal(AZION_UI, realpathSync(join(REPO, 'packages/ui')))
  assert.equal(THEME, realpathSync(join(REPO, 'packages/theme')))
})

test('the app depends on the libraries as workspace packages, with no alias or path into packages/', () => {
  const manifest = JSON.parse(readFileSync(join(APP, 'package.json'), 'utf8')) as {
    dependencies: Record<string, string>
  }
  for (const library of LIBRARIES) assert.equal(manifest.dependencies[library], 'workspace:*')
  const tsconfig = JSON.parse(readFileSync(join(APP, 'tsconfig.json'), 'utf8')) as {
    compilerOptions: { paths: Record<string, string[]> }
  }
  for (const targets of Object.values(tsconfig.compilerOptions.paths))
    for (const target of targets) assert.ok(target.startsWith('./src/'), target)
})
