import { GENERATIVE_LIMITS, validateGenerativeTree } from '../../utils/lib/generative-validate.js'
import { NOT_AVAILABLE } from '../lib/results.js'

const GENERATIVE_HOW_TO = [
  'A generated view is a JSON array of nodes: { component, props?, children?, key?, action? }.',
  '`component` is a PascalCase name from this catalog; `props` follows its JSON Schema (no other keys).',
  '`children` follows the entry: "none" takes none, "text" takes strings, { components } takes those nodes (and strings when it lists "text").',
  'Give every node a stable `key` so a streamed view keeps its nodes as they grow.',
  'Only an `actionable` component takes `action: { name, args? }`; the app runs it only when the name is on its allow-list.',
  'Text is plain text: never HTML, Markdown or script. Links and handlers are not props.',
  `A tree holds at most ${GENERATIVE_LIMITS.nodes} nodes and nests at most ${GENERATIVE_LIMITS.depth} levels.`,
  'Call validate_generative_tree before you send a tree; fix every issue it returns.'
]

export const GENERATIVE_EXAMPLE = [
  {
    component: 'StatTileGroup',
    key: 'traffic',
    props: { ariaLabel: 'Traffic, last 24 hours' },
    children: [
      {
        component: 'StatTile',
        key: 'requests',
        props: { label: 'Requests', value: 1284000, delta: 12.5, deltaLabel: 'vs yesterday' }
      },
      {
        component: 'StatTile',
        key: 'errors',
        props: { label: 'Error rate', value: 0.4, unit: '%', delta: -0.1, inverse: true }
      }
    ]
  },
  {
    component: 'Button',
    key: 'purge',
    props: { label: 'Purge cache', variant: 'secondary' },
    action: { name: 'purge_cache', args: { domain: 'app.example.com' } }
  }
]

export function getGenerativeCatalog(catalog) {
  if (!catalog.available) return NOT_AVAILABLE
  const generative = catalog.generative()
  if (!generative) {
    return {
      ok: false,
      message: 'This @aziontech/ui version ships no catalog/generative.json; upgrade it.'
    }
  }
  const components = {}
  for (const [name, entry] of Object.entries(generative.components)) {
    components[name] = {
      description: entry.description,
      props: entry.props,
      children: entry.children,
      ...(entry.actionable ? { actionable: true } : {})
    }
  }
  return {
    ok: true,
    version: generative.version,
    howTo: GENERATIVE_HOW_TO,
    example: GENERATIVE_EXAMPLE,
    components
  }
}

export function checkGenerativeTree(catalog, tree, { partial = false } = {}) {
  if (!catalog.available) return NOT_AVAILABLE
  const generative = catalog.generative()
  if (!generative) {
    return {
      ok: false,
      message: 'This @aziontech/ui version ships no catalog/generative.json; upgrade it.'
    }
  }
  const issues = validateGenerativeTree(tree, generative, { partial })
  return issues.length ? { ok: false, issues } : { ok: true, issues: [] }
}
