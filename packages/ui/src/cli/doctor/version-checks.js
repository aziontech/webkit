import { readFileSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

import { ALL_DEPS } from '../init/deps.js'
import { packageDir } from '../package-dir.js'
import {
  brokenVueTscIn,
  rangeAdmits,
  TYPESCRIPT_RANGE,
  VUE_TSC_BROKEN,
  VUE_TSC_KNOWN_GOOD,
  vueTscState
} from '../toolchain.js'
import { installedVersion, parsedPackage } from './project.js'

function vueState(vue) {
  if (!vue) return ['warn', 'vue is not installed — Azion UI needs vue ^3.5.']
  const [major, minor] = vue.split('.').map(Number)
  if (major === 3 && minor >= 5) return ['ok', `vue ${vue}`]
  return ['fail', `vue ${vue} is installed — Azion UI needs vue ^3.5.`]
}

export function vueVersionCheck({ projectDir, add }) {
  add('vue version', ...vueState(installedVersion(projectDir, 'vue')))
}

function tailwindState(tailwind) {
  if (!tailwind) {
    return [
      'warn',
      'tailwindcss is not installed — Azion UI components are styled with Tailwind v4.1 or later (it comes with @aziontech/theme).'
    ]
  }
  const [major, minor] = tailwind.split('.').map(Number)
  if (major === 4 && minor >= 1) return ['ok', `tailwindcss ${tailwind}`]
  return [
    'fail',
    `tailwindcss ${tailwind} is installed — Azion UI needs Tailwind 4.1 or later (src/azion-ui.css uses \`@source not\`).`
  ]
}

export function tailwindVersionCheck({ projectDir, add }) {
  add('tailwind version', ...tailwindState(installedVersion(projectDir, 'tailwindcss')))
}

export function dependencyVersionsCheck({ projectDir, pkg, add }) {
  const declared = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) }
  const present = ALL_DEPS.filter((dep) => dep in declared)
  if (!present.length) return
  const floating = present.filter((dep) => declared[dep] === 'latest')
  const lines = present.map((dep) => {
    const v = installedVersion(projectDir, dep)
    return `${dep}: declared ${declared[dep]}${v ? `, installed ${v}` : ', not installed'}`
  })
  if (!floating.length) {
    add('dependency versions', 'ok', lines.join('\n'))
    return
  }
  const pins = floating
    .map((dep) => {
      const v = installedVersion(projectDir, dep)
      return v ? `${dep}@^${v}` : dep
    })
    .join(', ')
  add(
    'dependency versions',
    'warn',
    `${floating.length} pinned as "latest" — consider pinning: ${pins}.\n${lines.join('\n')}`
  )
}

function reachableVersion(projectDir, dep) {
  try {
    const path = createRequire(join(projectDir, 'package.json')).resolve(`${dep}/package.json`)
    return JSON.parse(readFileSync(path, 'utf8')).version || null
  } catch {
    return null
  }
}

export function typescriptCheck({ projectDir, add }) {
  if (!installedVersion(projectDir, '@aziontech/ui')) return
  const typescript = reachableVersion(projectDir, 'typescript')
  const range = parsedPackage(packageDir(projectDir, '@aziontech/ui'))?.peerDependencies?.typescript
  if (typescript && range && !rangeAdmits(range, typescript)) {
    add(
      'typescript',
      'warn',
      `typescript ${typescript} is installed, but Azion UI supports ${range}. Install it: \`npm i -D typescript@${TYPESCRIPT_RANGE}\`. TypeScript 7 is supported when vue-tsc runs on it.`
    )
    return
  }
  add(
    'typescript',
    typescript ? 'ok' : 'warn',
    typescript
      ? `typescript ${typescript}`
      : 'typescript is not installed: @vue/compiler-sfc needs it to compile the Azion UI ' +
          'components whose props extend imported types, and `vite build` stops with "Failed to ' +
          `load TypeScript". Install it: \`npm i -D typescript@${TYPESCRIPT_RANGE}\`.`
  )
}

export function vueTscCheck({ projectDir, add }) {
  const tsc = vueTscState(projectDir)
  if (!tsc.declared && !tsc.installed) return
  const brokenInstalled = [tsc.installed, tsc.languageCore].find((v) => v && VUE_TSC_BROKEN[v])
  const brokenRange = tsc.installed ? [] : brokenVueTscIn(tsc.declared)
  const bad = brokenInstalled || brokenRange[0]
  add(
    'vue-tsc version',
    bad ? 'warn' : 'ok',
    bad
      ? `vue-tsc ${brokenInstalled ? `${bad} is installed` : `"${tsc.declared}" can resolve to ${bad}`}: ${VUE_TSC_BROKEN[bad]}. Pin it: \`npm i -D vue-tsc@${VUE_TSC_KNOWN_GOOD}\`.`
      : `vue-tsc ${tsc.installed ? `${tsc.installed} installed` : `declared ${tsc.declared}`}`
  )
}

function caretSatisfies(range, version) {
  const m = /^\^(\d+)\.(\d+)\.(\d+)$/.exec(range)
  if (!m) return true
  const r = m.slice(1).map(Number)
  const v = String(version).split('.').map(Number)
  if (v[0] !== r[0]) return false
  return v[1] > r[1] || (v[1] === r[1] && v[2] >= r[2])
}

function nestedTheme(projectDir, azionUiDir) {
  const nestedDir = join(azionUiDir, 'node_modules', '@aziontech', 'theme')
  const nested = parsedPackage(nestedDir)
  if (!nested) return null
  const usedDir = packageDir(projectDir, '@aziontech/theme')
  const sameCopy = usedDir && realpathSync(nestedDir) === realpathSync(usedDir)
  return sameCopy ? null : nested.version || null
}

function themeProblems({ nested, azionUiPkg, themeRange, theme }) {
  const problems = []
  if (nested) {
    problems.push(
      `a second copy of @aziontech/theme (${nested}) is nested under @aziontech/ui — remove it so one theme drives the tokens`
    )
  }
  if (!theme) {
    problems.push('@aziontech/theme is not installed — install it next to @aziontech/ui')
    return problems
  }
  const fits = themeRange ? caretSatisfies(themeRange, theme) : true
  if (!fits) {
    problems.push(
      `@aziontech/theme ${theme} does not satisfy the ${themeRange} ui ${azionUiPkg.version} expects`
    )
  }
  return problems
}

export function themeVersionCheck({ projectDir, add }) {
  const azionUiDir = packageDir(projectDir, '@aziontech/ui')
  const azionUiPkg = azionUiDir && parsedPackage(azionUiDir)
  if (!azionUiPkg) return
  const themeRange = azionUiPkg.peerDependencies?.['@aziontech/theme']
  const theme = installedVersion(projectDir, '@aziontech/theme')
  const nested = nestedTheme(projectDir, azionUiDir)
  const problems = themeProblems({ nested, azionUiPkg, themeRange, theme })
  add(
    'theme version',
    problems.length ? 'fail' : 'ok',
    problems.length
      ? problems.join('\n')
      : `@aziontech/theme ${theme} matches ui ${azionUiPkg.version} (${themeRange ?? 'any'})`
  )
}
