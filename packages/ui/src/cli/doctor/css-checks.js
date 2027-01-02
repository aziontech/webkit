import { join } from 'node:path'

import { nuxtConfigText } from '../app-layout.js'
import { exclusionLine, exclusionsFor, missingExclusions, planSources } from '../css-sources.js'
import {
  firstExisting,
  POSTCSS_CONFIG_CANDIDATES,
  read,
  usesTailwindVitePlugin,
  VITE_CONFIG_CANDIDATES
} from '../init/project-files.js'
import { rawColourStylesheets, VITE_PLUGIN_SPECIFIER } from '../init/styles.js'

const unregistered = (cssFile) =>
  `${cssFile} does not register ui with Tailwind — component classes will not compile ` +
  `(unstyled UI). Add \`@import './azion-ui.sources.css';\` (6.0: \`@aziontech/ui/styles\` ` +
  `no longer scans Azion UI) and run \`npx @aziontech/ui css\`.`

function notChecked({ cssEntry, cssFile, layout, add }, check) {
  if (cssEntry || layout.framework !== 'nuxt') return false
  add(
    check,
    'skip',
    `${cssFile} was not found, so the stylesheet this Nuxt app loads (the \`css\` list in ` +
      `${layout.nuxtConfig}) was not read. Check it by hand, or run \`npx @aziontech/ui init\` ` +
      `to write ${cssFile}.`
  )
  return true
}

function importsSources(cssEntry) {
  return Boolean(cssEntry && /@import\b[^\n]*['"]\.\/azion-ui\.sources\.css['"]/.test(cssEntry))
}

function registration(cssEntry, cssFile) {
  if (!cssEntry) return null
  if (importsSources(cssEntry)) {
    return `${cssFile} registers the Azion UI files this app imports (${cssFile.replace(/azion-ui\.css$/, 'azion-ui.sources.css')})`
  }
  if (/@import\b[^\n]*@aziontech\/ui\/styles\/all/.test(cssEntry)) {
    return `${cssFile} registers every Azion UI component (@aziontech/ui/styles/all) — the app ships the CSS of all of them; import ./azion-ui.sources.css instead to compile only what it uses`
  }
  if (/@source\b[^\n]*@aziontech\/ui/.test(cssEntry)) {
    return `${cssFile} registers ui with an explicit @source`
  }
  return null
}

export function sourceRegistrationCheck(context) {
  const { cssEntry, cssFile, add } = context
  if (notChecked(context, 'azion-ui.css @source')) return
  const registered = registration(cssEntry, cssFile)
  add('azion-ui.css @source', registered ? 'ok' : 'fail', registered || unregistered(cssFile))
}

const guidanceName = (path) => path.replace(/^(\.\.?\/)+/, '')

export function sourceExclusionCheck(context) {
  const { cssEntry, cssFile, layout, add } = context
  if (notChecked(context, 'azion-ui.css @source not') || !cssEntry) return
  const unexcluded = missingExclusions(cssEntry, exclusionsFor(layout.srcDir))
  add(
    'azion-ui.css @source not',
    unexcluded.length ? 'warn' : 'ok',
    unexcluded.length
      ? `${cssFile} does not keep ${unexcluded.map(guidanceName).join(', ')} out of the ` +
          `Tailwind scan, so the example classes in the AI guidance files compile into your CSS. Add ` +
          `${unexcluded.map((p) => `\`${exclusionLine(p)}\``).join(' ')} (or run \`npx ` +
          `@aziontech/ui init\`).`
      : `${cssFile} keeps the AI guidance files (.agents, AGENTS.md, .claude, CLAUDE.md) out of the Tailwind scan`
  )
}

function staleDetail(sources) {
  const sourcesFile = sources.file
  const listed = new Set((sources.current ?? '').split('\n'))
  const missing = sources.content
    .split('\n')
    .filter((l) => l.startsWith('@source') && !listed.has(l))
  return (
    `${sourcesFile} is out of ` +
    `date${missing.length ? ` — ${missing.length} imported Azion UI file(s) are missing, so their components render unstyled` : ''}. ` +
    `Run \`npx @aziontech/ui css\` (the Vite plugin, ${VITE_PLUGIN_SPECIFIER}, keeps it ` +
    `current on every dev and build).`
  )
}

function neverGenerated(sources) {
  return !(sources.current ?? '').split('\n').some((line) => line.startsWith('@source'))
}

function sourcesState(sources, hasPlugin) {
  const sourcesFile = sources.file
  if (sources.stale && hasPlugin && neverGenerated(sources)) {
    return [
      'warn',
      `${sourcesFile} is not generated yet (it was written before @aziontech/ui was ` +
        `installed). The Vite plugin, ${VITE_PLUGIN_SPECIFIER}, writes it on the first dev or ` +
        `build; run \`npx @aziontech/ui css\` to write it now.`
    ]
  }
  if (sources.stale) return ['fail', staleDetail(sources)]
  if (sources.resolved) {
    return [
      'ok',
      `${sourcesFile} lists ${sources.files.length} Azion UI file(s) for ${sources.subpaths.length} import(s)`
    ]
  }
  if (sources.subpaths.length) {
    return [
      'warn',
      `@aziontech/ui is not installed, so ${sourcesFile} cannot list the files of ${sources.subpaths.length} import(s). Install, then run \`npx @aziontech/ui css\`.`
    ]
  }
  return ['ok', `${sourcesFile} is current (no Azion UI imports yet)`]
}

function viteConfigState(projectDir, layout) {
  if (layout.framework === 'nuxt') {
    const text = nuxtConfigText(projectDir, layout)
    return {
      viteCfg: layout.nuxtConfig,
      hasPlugin: text.includes(VITE_PLUGIN_SPECIFIER),
      nuxt: true
    }
  }
  const viteCfg = firstExisting(projectDir, VITE_CONFIG_CANDIDATES)
  const hasPlugin = Boolean(
    viteCfg && read(join(projectDir, viteCfg))?.includes(VITE_PLUGIN_SPECIFIER)
  )
  return { viteCfg, hasPlugin }
}

function vitePluginFix({ nuxt }) {
  return nuxt
    ? '`azionUi()` to `vite.plugins` (or re-run `npx @aziontech/ui init`, which edits a plain config)'
    : '`azionUi()` to plugins'
}

function vitePluginCheck({ viteCfg, hasPlugin, nuxt }, sourcesFile, add) {
  if (!viteCfg) return
  add(
    'ui vite plugin',
    hasPlugin ? 'ok' : 'warn',
    hasPlugin
      ? `${viteCfg} runs ${VITE_PLUGIN_SPECIFIER}, so ${sourcesFile} follows your imports`
      : `${viteCfg} does not run ${VITE_PLUGIN_SPECIFIER} — ${sourcesFile} goes stale when you ` +
          `import a new component. Add \`import azionUi from '${VITE_PLUGIN_SPECIFIER}'\` and ` +
          `${vitePluginFix({ nuxt })}.`
  )
}

export function sourcesFileCheck(context) {
  const { projectDir, cssEntry, layout, add } = context
  if (notChecked(context, 'azion-ui css sources') || !importsSources(cssEntry)) return
  const vite = viteConfigState(projectDir, layout)
  const sources = planSources(projectDir)
  add('azion-ui css sources', ...sourcesState(sources, vite.hasPlugin))
  vitePluginCheck(vite, sources.file, add)
}

function tailwindBuildState(projectDir) {
  const postcssCfg = firstExisting(projectDir, POSTCSS_CONFIG_CANDIDATES)
  const runsTailwind = Boolean(
    postcssCfg && read(join(projectDir, postcssCfg))?.includes('@tailwindcss/postcss')
  )
  if (usesTailwindVitePlugin(projectDir)) {
    return runsTailwind
      ? [
          'warn',
          `Tailwind runs through @tailwindcss/vite and ${postcssCfg} adds @tailwindcss/postcss too — Tailwind is processed twice. Remove @tailwindcss/postcss from ${postcssCfg}.`
        ]
      : ['ok', 'Tailwind runs through @tailwindcss/vite (no PostCSS config needed)']
  }
  if (runsTailwind) return ['ok', `Tailwind runs through PostCSS (${postcssCfg})`]
  if (postcssCfg) {
    return [
      'warn',
      `${postcssCfg} does not load @tailwindcss/postcss and @tailwindcss/vite is not installed — ` +
        `Tailwind v4 may not run in the build. Add the plugin (see \`npx @aziontech/ui init ` +
        `--dry-run\`).`
    ]
  }
  return [
    'warn',
    'neither @tailwindcss/vite nor a PostCSS config — Tailwind v4 may not run in the build. Run `npx @aziontech/ui init`.'
  ]
}

export function tailwindBuildCheck({ projectDir, add }) {
  add('tailwind build', ...tailwindBuildState(projectDir))
}

export function rawColoursCheck({ projectDir, add }) {
  const rawStylesheets = rawColourStylesheets(projectDir)
  if (!rawStylesheets.length) return
  add(
    'raw colours in styles',
    'warn',
    `${rawStylesheets.join(', ')} — hex/rgb/hsl values that the Azion UI stylelint rejects, so the pre-commit hook fails. Use theme tokens, or delete a starter template's stylesheet and its import.`
  )
}

export function themeImportCheck(context) {
  const { cssEntry, cssFile, add } = context
  if (notChecked(context, 'theme import')) return
  const themed = Boolean(cssEntry && /@import\b[^\n]*@aziontech\/theme/.test(cssEntry))
  add(
    'theme import',
    themed ? 'ok' : 'fail',
    themed
      ? `${cssFile} imports '@aziontech/theme' (tokens + Tailwind)`
      : `${cssFile} does not \`@import '@aziontech/theme'\` — no design tokens, so every component renders unstyled. Run \`npx @aziontech/ui init\`.`
  )
}
