import { createHash } from 'node:crypto'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

import { appLayout, inSrc, nuxtConfigText } from '../app-layout.js'
import {
  exclusionLine,
  exclusionsFor,
  missingExclusions,
  planSources,
  SOURCE_EXCLUSIONS,
  SOURCES_IMPORT
} from '../css-sources.js'
import { unifiedDiff } from '../text-diff.js'
import { patchHtmlLang } from './html-lang.js'
import { patchNuxtConfig } from './nuxt-config.js'
import { BUILD_OUTPUT_DIRS, firstExisting, read, VITE_CONFIG_CANDIDATES } from './project-files.js'

export function styleEntryContent(exclusions = SOURCE_EXCLUSIONS) {
  return `/* @aziontech/ui design-system styles. Import this once from your app entry. */
@import '@aziontech/theme';

/* The Azion fonts (Rubik, Roboto Mono, Noto Sans Arabic), shipped inside @aziontech/theme.
   Delete this line if your app hosts its own font files. */
@import '@aziontech/theme/fonts.css';

/* The base rules Azion UI components share. */
@import '@aziontech/ui/styles';

/* The Azion UI files this app imports, so Tailwind compiles only the classes they use. The
   Vite plugin (@aziontech/ui/vite-plugin) rewrites it when your imports change; without
   Vite, run \`npx @aziontech/ui css\` after adding or removing an Azion UI import. */
${SOURCES_IMPORT}

/* The AI guidance files are full of example classes that are not your UI: keep them out of the scan. */
${exclusions.map(exclusionLine).join('\n')}

/* Text rendering. The type ladder is drawn at these settings, so they are the design
   system's default — and they live here, in your file, so you can change them. */
@layer base {
  html {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}
`
}

export const fingerprint = (text) =>
  createHash('sha256').update(text.replace(/\r\n/g, '\n').trimEnd()).digest('hex').slice(0, 16)

const EARLIER_STYLE_ENTRIES = [
  '42d5b05127616e6d',
  '3c498ad1699cc895',
  '04b3cbca9b8c78fa',
  '014e7a73f539943e',
  'f0c58d451b181d7f',
  'c45ab2a0f76cc676'
]

const styleEntryPath = (layout) => inSrc(layout, 'azion-ui.css')

function registersAzionUi(css) {
  return (
    /@import\b[^\n]*['"]\.\/azion-ui\.sources\.css['"]/.test(css) ||
    /@import\b[^\n]*@aziontech\/ui\/styles\/all/.test(css) ||
    /@source\b[^\n]*@aziontech\/ui/.test(css)
  )
}

function patchStyleEntry(css, wanted) {
  const lines = css.split('\n')
  const added = []
  const lastImport = () => lines.findLastIndex((line) => /^\s*@import\b/.test(line))
  if (!registersAzionUi(css)) {
    const styles = lines.findIndex((line) =>
      /^\s*@import\b[^\n]*@aziontech\/ui\/styles['"]/.test(line)
    )
    lines.splice((styles >= 0 ? styles : lastImport()) + 1, 0, SOURCES_IMPORT)
    added.push(SOURCES_IMPORT)
  }
  const exclusions = missingExclusions(css, wanted).map(exclusionLine)
  if (exclusions.length) {
    const sources = lines.findIndex((line) => line.includes("'./azion-ui.sources.css'"))
    lines.splice((sources >= 0 ? sources : lastImport()) + 1, 0, ...exclusions)
    added.push(...exclusions)
  }
  return { css: lines.join('\n'), added }
}

function styleEntryAction(projectDir, layout) {
  const path = styleEntryPath(layout)
  const exclusions = exclusionsFor(layout.srcDir)
  const content = styleEntryContent(exclusions)
  const current = read(join(projectDir, path))
  const unchanged = { type: 'write', path, content, skipIfExists: true }
  if (current == null || fingerprint(current) === fingerprint(content)) return unchanged
  if (EARLIER_STYLE_ENTRIES.includes(fingerprint(current))) {
    return {
      type: 'write',
      path,
      content,
      note: 'the untouched template of an earlier Azion UI, replaced with the 6.0 one'
    }
  }
  const { css, added } = patchStyleEntry(current, exclusions)
  if (!added.length) return unchanged
  return {
    type: 'write',
    path,
    content: css,
    note: `edited by hand, so only added ${added.join(' ')}`
  }
}

export const VITE_PLUGIN_SPECIFIER = '@aziontech/ui/vite-plugin'
const VITE_PLUGIN_IMPORT = `import azionUi from '${VITE_PLUGIN_SPECIFIER}'`

export function patchViteConfig(src) {
  if (src.includes(VITE_PLUGIN_SPECIFIER)) return src
  const plugins = /\bplugins\s*:\s*\[(\s*)/.exec(src)
  if (!plugins) return null
  const space = plugins[1]
  const at = plugins.index + plugins[0].length
  const inserted = space.includes('\n') ? `azionUi(),${space}` : 'azionUi(), '
  const withPlugin = `${src.slice(0, at)}${inserted}${src.slice(at)}`
  const imports = [...withPlugin.matchAll(/^import\b[^;]*?['"][^'"\n]+['"];?[ \t]*$/gm)]
  const last = imports.at(-1)
  if (!last) return `${VITE_PLUGIN_IMPORT}\n${withPlugin}`
  const end = last.index + last[0].length
  return `${withPlugin.slice(0, end)}\n${VITE_PLUGIN_IMPORT}${withPlugin.slice(end)}`
}

const NUXT_CONFIG_LINES = `import tailwindcss from '@tailwindcss/vite'
${VITE_PLUGIN_IMPORT}

export default defineNuxtConfig({
  css: ['~/azion-ui.css'],
  app: { head: { htmlAttrs: { lang: 'en' } } },
  vite: {
    plugins: [tailwindcss(), azionUi()],
    ssr: { noExternal: ['@aziontech/ui'] }
  }
})`

function nuxtPluginActions(projectDir, layout, sourcesFile) {
  const text = nuxtConfigText(projectDir, layout)
  const patch = patchNuxtConfig(text)
  if (patch.content === text) return []
  const why = `so ${styleEntryPath(layout)} loads and ${sourcesFile} follows your imports`
  if (patch.refused) {
    return [
      {
        type: 'advise',
        message:
          `Nuxt app (srcDir: ${layout.srcDir}, ${layout.srcReason}). ${layout.nuxtConfig} was not ` +
          `edited: ${patch.refused}. Merge these lines into it by hand, ${why}:\n${NUXT_CONFIG_LINES}`
      }
    ]
  }
  const write = {
    type: 'write',
    path: layout.nuxtConfig,
    content: patch.content,
    note: `added the Azion UI stylesheet${patch.htmlLang === 'added' ? ', the page language' : ''} and Vite plugins, ${why}`,
    diff: unifiedDiff(text, patch.content, {
      oldLabel: layout.nuxtConfig,
      newLabel: layout.nuxtConfig
    })
  }
  if (patch.htmlLang !== 'advise') return [write]
  const lang =
    `${layout.nuxtConfig} has an \`app\` entry, so the page language was not added: set ` +
    `\`app.head.htmlAttrs.lang\` (\`app: { head: { htmlAttrs: { lang: 'en' } } }\`), or call ` +
    `\`useHead({ htmlAttrs: { lang } })\` where the locale changes. \`check --url\` fails a page without it.`
  return [write, { type: 'advise', message: lang }]
}

function vitePluginActions(projectDir, sourcesFile) {
  const cfg = firstExisting(projectDir, VITE_CONFIG_CANDIDATES)
  if (!cfg) {
    return [
      {
        type: 'advise',
        message:
          `No Vite config found. Run \`npx @aziontech/ui css\` after you add or remove an Azion UI ` +
          `import: it rewrites ${sourcesFile}, the list of Azion UI files Tailwind compiles (doctor and ` +
          `check fail when it is stale).`
      }
    ]
  }
  const src = read(join(projectDir, cfg)) || ''
  const patched = patchViteConfig(src)
  if (patched === src) return []
  if (patched === null) {
    return [
      {
        type: 'advise',
        message: `Add the Azion UI plugin to ${cfg} so ${sourcesFile} follows your imports:\n${VITE_PLUGIN_IMPORT}\n// plugins: [azionUi(), …]`
      }
    ]
  }
  return [
    {
      type: 'write',
      path: cfg,
      description: `add the Azion UI Vite plugin (${VITE_PLUGIN_SPECIFIER})`,
      content: patched
    }
  ]
}

function htmlLangActions(projectDir) {
  const src = read(join(projectDir, 'index.html'))
  if (!src) return []
  const patched = patchHtmlLang(src)
  if (patched === src) return []
  return [
    {
      type: 'write',
      path: 'index.html',
      description:
        'set the page language (`<html lang="en">`): `check --url` fails a page without it',
      content: patched
    }
  ]
}

export function styleActions(projectDir) {
  const layout = appLayout(projectDir)
  const sources = planSources(projectDir)
  return [
    styleEntryAction(projectDir, layout),
    { type: 'write', path: sources.file, content: sources.content },
    ...(layout.framework === 'nuxt'
      ? nuxtPluginActions(projectDir, layout, sources.file)
      : [...vitePluginActions(projectDir, sources.file), ...htmlLangActions(projectDir)])
  ]
}

const RAW_COLOUR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/

export function rawColourStylesheets(projectDir) {
  const layout = appLayout(projectDir)
  const styleEntry = styleEntryPath(layout)
  const found = []
  const walk = (rel) => {
    let entries
    try {
      entries = readdirSync(join(projectDir, rel), { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const child = rel === '.' ? entry.name : `${rel}/${entry.name}`
      if (entry.name.startsWith('.') || BUILD_OUTPUT_DIRS.includes(entry.name)) continue
      if (entry.isDirectory()) walk(child)
      else if (/\.(css|scss)$/.test(entry.name) && child !== styleEntry) {
        if (RAW_COLOUR.test(read(join(projectDir, child)) || '')) found.push(child)
      }
    }
  }
  walk(layout.srcDir)
  return found.sort()
}
