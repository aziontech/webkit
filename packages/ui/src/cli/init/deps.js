import { readFileSync } from 'node:fs'

import { appLayout } from '../app-layout.js'
import {
  appNode,
  brokenVueTscIn,
  depDecision,
  STYLELINT_LEGACY_RANGE,
  STYLELINT_NODE,
  STYLELINT_RANGE,
  stylelintRangeFor,
  TYPESCRIPT_RANGE,
  VUE_TSC_BROKEN,
  VUE_TSC_KNOWN_GOOD,
  vueTscState
} from '../toolchain.js'
import { usesTailwindVitePlugin } from './project-files.js'

const OWN = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'))

export const DEP_VERSIONS = {
  '@aziontech/ui': `^${OWN.version}`,
  '@aziontech/theme': OWN.peerDependencies['@aziontech/theme'],
  '@aziontech/icons': OWN.peerDependencies['@aziontech/icons'],
  eslint: '^10.16.0',
  stylelint: STYLELINT_LEGACY_RANGE,
  'vue-eslint-parser': '^10.5.1',
  'eslint-plugin-vuejs-accessibility': '^2.6.3',
  '@typescript-eslint/parser': '^8.75.0',
  'postcss-html': '^1.8.1',
  'postcss-scss': '^4.0.9',
  husky: '^9.1.7'
}

export const DEP_VERSION = (dep) => DEP_VERSIONS[dep]

const DEP_FLOORS = {
  eslint: '^9.0.0',
  'vue-eslint-parser': '^9.0.0'
}

export const RUNTIME_DEPS = ['@aziontech/ui', '@aziontech/theme']
export const ICONS_DEP = '@aziontech/icons'

export const DEV_DEPS = [
  'eslint',
  'stylelint',
  'vue-eslint-parser',
  'eslint-plugin-vuejs-accessibility',
  '@typescript-eslint/parser',
  'postcss-html',
  'postcss-scss',
  'husky'
]

export const STYLE_DEV_DEPS = [
  { dep: 'tailwindcss', version: '^4.1.0' },
  { dep: '@tailwindcss/postcss', version: '^4.1.0' }
]

const TAILWIND_VITE_DEP = { dep: '@tailwindcss/vite', version: '^4.1.0' }

export const ALL_DEPS = [
  ...RUNTIME_DEPS,
  ICONS_DEP,
  ...DEV_DEPS,
  ...STYLE_DEV_DEPS.map((d) => d.dep)
]

function declaredField(pkg, dep) {
  if (pkg.dependencies?.[dep]) return 'dependencies'
  if (pkg.devDependencies?.[dep]) return 'devDependencies'
  return null
}

function depAction(pkg, dep, version, dev) {
  const field = declaredField(pkg, dep)
  const declared = field ? pkg[field][dep] : null
  const action = { type: 'add-dep', dep, version, dev: field ? field === 'devDependencies' : dev }
  const floor = DEP_FLOORS[dep] ?? version
  const decision = depDecision(declared, floor)
  if (decision === 'keep') Object.assign(action, { keep: declared, needs: floor })
  if (decision === 'upgrade') action.replace = declared
  return action
}

function vueTscActions(projectDir) {
  const state = vueTscState(projectDir)
  if (!state.typescript) return []
  const why = (versions) => {
    const byText = new Map()
    for (const version of versions) {
      const text = VUE_TSC_BROKEN[version]
      byText.set(text, [...(byText.get(text) ?? []), version])
    }
    return [...byText].map(([text, same]) => `vue-tsc ${same.join(' and ')}: ${text}`).join('; ')
  }
  if (!state.declared) {
    return [
      {
        type: 'advise',
        message:
          `TypeScript project without vue-tsc: add it pinned to a known-good version (\`npm i -D ` +
          `vue-tsc@${VUE_TSC_KNOWN_GOOD}\`) so \`vue-tsc -b\` type-checks Azion UI templates. Avoid ` +
          `${why(Object.keys(VUE_TSC_BROKEN))}.`
      }
    ]
  }
  const broken = brokenVueTscIn(state.declared)
  if (!broken.length) return []
  return [
    {
      type: 'advise',
      message:
        `vue-tsc "${state.declared}" was left as it is, but it can resolve to a release with a known ` +
        `bug: ${why(broken)}. If \`vue-tsc -b\` reports it, move to the release with the fix: \`npm i -D ` +
        `vue-tsc@${VUE_TSC_KNOWN_GOOD}\`.`
    }
  ]
}

function stylelintVersion(projectDir, pkg) {
  const field = declaredField(pkg, 'stylelint')
  if (field && depDecision(pkg[field].stylelint, STYLELINT_LEGACY_RANGE) === 'keep') {
    return { version: STYLELINT_LEGACY_RANGE }
  }
  const { node, source } = appNode(projectDir, pkg)
  const version = stylelintRangeFor(node)
  if (version === STYLELINT_RANGE) return { version }
  const advise = {
    type: 'advise',
    message:
      `stylelint ${STYLELINT_LEGACY_RANGE} was chosen because ${source} ("${node}") admits a Node ` +
      `that stylelint 18 does not run on (it needs ${STYLELINT_NODE}). Move to ` +
      `stylelint@${STYLELINT_RANGE} once the app's Node is in that range.`
  }
  return { version, advise }
}

function devDepActions(pkg, gitHooks, stylelint) {
  return DEV_DEPS.filter((dep) => dep !== 'husky' || gitHooks).map((dep) => {
    const version = dep === 'stylelint' ? stylelint.version : DEP_VERSION(dep)
    return depAction(pkg, dep, version, true)
  })
}

function styleDepActions(projectDir, pkg) {
  const nuxt = appLayout(projectDir).framework === 'nuxt'
  const tailwindVite = nuxt || usesTailwindVitePlugin(projectDir)
  const actions = STYLE_DEV_DEPS.filter(
    ({ dep }) => !(tailwindVite && dep === '@tailwindcss/postcss')
  ).map(({ dep, version }) => depAction(pkg, dep, version, true))
  if (nuxt) {
    actions.push(depAction(pkg, TAILWIND_VITE_DEP.dep, TAILWIND_VITE_DEP.version, true))
  }
  return actions
}

export function depActions(projectDir, pkg, { icons, gitHooks }) {
  const runtimeDeps = icons ? [...RUNTIME_DEPS, ICONS_DEP] : RUNTIME_DEPS
  const actions = runtimeDeps.map((dep) => depAction(pkg, dep, DEP_VERSION(dep), false))
  const stylelint = stylelintVersion(projectDir, pkg)
  actions.push(...devDepActions(pkg, gitHooks, stylelint))
  if (stylelint.advise) actions.push(stylelint.advise)
  actions.push(...styleDepActions(projectDir, pkg))
  if (!declaredField(pkg, 'typescript')) {
    actions.push({ type: 'add-dep', dep: 'typescript', version: TYPESCRIPT_RANGE, dev: true })
  }
  actions.push(...vueTscActions(projectDir))
  actions.push({
    type: 'advise',
    message:
      'Dependencies recorded in package.json — run your package manager install (npm install / pnpm install / yarn) to fetch them.'
  })
  return actions
}
