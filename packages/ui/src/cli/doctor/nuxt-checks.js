import { relative } from 'node:path'

import { read } from '../init/project-files.js'

const ALIAS_TYPE_IMPORT = /import\s+(type\s+)?\{([^}]*)\}\s+from\s+['"]((?:~~?|@@?)\/[^'"]+)['"]/g
const PROPS_TYPE = /defineProps\s*<\s*([A-Za-z_$][\w$]*)\s*>/g

function scriptSetup(source) {
  const match = /<script\b[^>]*\bsetup\b[^>]*>([\s\S]*?)<\/script>/.exec(source)
  return match ? match[1] : ''
}

function aliasedTypes(script) {
  const names = new Map()
  for (const [, typeOnly, list, from] of script.matchAll(ALIAS_TYPE_IMPORT)) {
    for (const raw of list.split(',')) {
      const item = raw.trim()
      if (!item || (!typeOnly && !item.startsWith('type '))) continue
      const parts = item.replace(/^type\s+/, '').split(/\s+as\s+/)
      names.set((parts[1] || parts[0]).trim(), from)
    }
  }
  return names
}

export function aliasedPropsTypes(source) {
  const script = scriptSetup(source)
  if (!script.includes('defineProps')) return []
  const names = aliasedTypes(script)
  const found = []
  for (const [, name] of script.matchAll(PROPS_TYPE)) {
    if (names.has(name)) found.push({ name, from: names.get(name) })
  }
  return found
}

export function nuxtPropsTypeCheck({ projectDir, srcFiles, layout, add }) {
  if (layout.framework !== 'nuxt') return
  const hits = []
  for (const file of srcFiles) {
    if (!file.endsWith('.vue')) continue
    for (const hit of aliasedPropsTypes(read(file) || '')) {
      hits.push(`${relative(projectDir, file)} (${hit.name} from ${hit.from})`)
    }
  }
  add(
    'props type imports',
    hits.length ? 'warn' : 'ok',
    hits.length
      ? `defineProps takes a type imported through a Nuxt alias in ${hits.slice(0, 3).join(', ')}` +
          `${hits.length > 3 ? ` and ${hits.length - 3} more` : ''}. The Vue compiler resolves ` +
          'that type without the alias, so the component fails at run time while vue-tsc passes: ' +
          'import it with a relative path (`../types/props`).'
      : 'no defineProps type comes through a Nuxt alias'
  )
}
