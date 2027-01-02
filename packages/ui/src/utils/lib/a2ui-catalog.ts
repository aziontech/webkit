import { A2UI_AZION_CATALOG_ID, A2UI_VERSION } from './a2ui-map'
import type { GenerativeCatalog, GenerativeCatalogEntry } from './generative-types'
import { GENERATIVE_TEXT } from './generative-validate.js'

/** An A2UI 1.0 catalog definition, the shape a renderer sends in `inlineCatalogs` or an agent reads in its prompt. */
export interface A2uiCatalogDefinition {
  /** The JSON Schema dialect. */
  $schema: string
  /** The same id as `catalogId`. */
  $id: string
  /** The id an agent names in `createSurface.catalogId`. */
  catalogId: string
  /** The A2UI version of the catalog. */
  protocolVersion: string
  /** The catalog's title. */
  title: string
  /** What the catalog holds. */
  description: string
  /** Rules a model follows when it writes for this catalog. */
  instructions: string
  /** Every component, by name, as a JSON Schema. */
  components: Record<string, Record<string, unknown>>
  /** Functions; this catalog adds none. */
  functions: Record<string, unknown>
  /** The `anyComponent` and `anyFunction` unions A2UI validators read. */
  $defs: Record<string, unknown>
}

const COMMON = 'common_types.json#/$defs'

const INSTRUCTIONS = [
  'Draw only the components listed here, by their exact names.',
  'Children are component ids in `children`, or a template `{ "componentId", "path" }` over a list in the data model.',
  'A component that takes text carries it in `text`, drawn before its children.',
  'A button opens a link only through the `openUrl` function; the app receives it as an `openUrl` action with `{ url }`.',
  'A button runs an `event` action; the app checks the event name against its allow-list.',
  'Bindings (`@path`, `formatString`) are read once, when the view is drawn; the view takes no input.'
].join('\n')

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function bindable(schema: unknown): Record<string, unknown> {
  return { anyOf: [schema, { $ref: `${COMMON}/DataBinding` }] }
}

function componentSchema(name: string, entry: GenerativeCatalogEntry): Record<string, unknown> {
  const declared = isRecord(entry.props['properties']) ? entry.props['properties'] : {}
  const properties: Record<string, unknown> = { component: { const: name } }
  for (const [prop, schema] of Object.entries(declared)) properties[prop] = bindable(schema)
  const schema: Record<string, unknown> = { type: 'object', description: entry.description }
  const components = typeof entry.children === 'object' ? entry.children.components : []
  const takesText = entry.children === 'text' || components.includes(GENERATIVE_TEXT)
  if (takesText && !('text' in properties)) {
    properties['text'] = { $ref: `${COMMON}/DynamicString` }
  }
  const allowed = components.filter((child) => child !== GENERATIVE_TEXT)
  if (allowed.length) {
    properties['children'] = { $ref: `${COMMON}/ChildList` }
    schema['allowedChildren'] = allowed
  }
  if (entry.actionable) properties['action'] = { $ref: `${COMMON}/Action` }
  const required = Array.isArray(entry.props['required']) ? entry.props['required'] : []
  schema['properties'] = properties
  schema['required'] = ['component', ...required.filter((prop) => typeof prop === 'string')]
  return schema
}

export function toA2uiCatalog(
  catalog: GenerativeCatalog,
  options: { catalogId?: string } = {}
): A2uiCatalogDefinition {
  const catalogId = options.catalogId ?? A2UI_AZION_CATALOG_ID
  const names = Object.keys(catalog.components).filter((name) => name !== 'Surface')
  const components: Record<string, Record<string, unknown>> = {}
  for (const name of names) components[name] = componentSchema(name, catalog.components[name])
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: catalogId,
    catalogId,
    protocolVersion: A2UI_VERSION,
    title: 'Azion UI generative catalog',
    description: 'Azion UI components a model may draw in a generated view.',
    instructions: INSTRUCTIONS,
    components,
    functions: {},
    $defs: {
      anyComponent: {
        oneOf: names.map((name) => ({ $ref: `#/components/${name}` })),
        discriminator: { propertyName: 'component' }
      },
      anyFunction: { not: {} }
    }
  }
}
