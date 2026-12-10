import { readFileSync } from 'node:fs'

import { appLayout } from '../app-layout.js'
import {
  brokenVueTscIn,
  depDecision,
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
  stylelint: '^17.7.0',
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

export function depActions(projectDir, pkg, { icons, gitHooks }) {
  const actions = []
  const runtimeDeps = icons ? [...RUNTIME_DEPS, ICONS_DEP] : RUNTIME_DEPS
  for (const dep of runtimeDeps) {
    actions.push(depAction(pkg, dep, DEP_VERSION(dep), false))
  }
  for (const dep of DEV_DEPS) {
    if (dep === 'husky' && !gitHooks) continue
    actions.push(depAction(pkg, dep, DEP_VERSION(dep), true))
  }
  const nuxt = appLayout(projectDir).framework === 'nuxt'
  const tailwindVite = nuxt || usesTailwindVitePlugin(projectDir)
  for (const { dep, version } of STYLE_DEV_DEPS) {
    if (tailwindVite && dep === '@tailwindcss/postcss') continue
    actions.push(depAction(pkg, dep, version, true))
  }
  if (nuxt) {
    actions.push(depAction(pkg, TAILWIND_VITE_DEP.dep, TAILWIND_VITE_DEP.version, true))
  }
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
