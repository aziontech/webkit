import type { GenerativeCatalog } from './generative-types'

/** One A2UI component definition: an id, a component type and its properties, children referenced by id. */
export interface A2uiComponent {
  /** The instance id other components reference. */
  id: string
  /** The component type, such as `Text` or `Card`. */
  component: string
  /** Any other property, as the catalog defines it. */
  [property: string]: unknown
}

/** The A2UI `createSurface` message body. */
export interface A2uiCreateSurface {
  /** The surface id. */
  surfaceId: string
  /** The catalog the surface's components resolve against. */
  catalogId?: string
  /** Components sent with the surface. */
  components?: A2uiComponent[]
  /** The initial data model. */
  dataModel?: Record<string, unknown>
  /** Other fields, such as `sendDataModel`, that the adapter does not read. */
  [property: string]: unknown
}

/** The A2UI `updateComponents` message body. */
export interface A2uiUpdateComponents {
  /** The surface id. */
  surfaceId: string
  /** Components to add or replace, by id. */
  components: A2uiComponent[]
}

/** The A2UI `updateDataModel` message body. */
export interface A2uiUpdateDataModel {
  /** The surface id. */
  surfaceId: string
  /** A JSON Pointer; the whole model when left out or `/`. */
  path?: string
  /** The new value; `null` removes the key. */
  value?: unknown
}

/** The A2UI `deleteSurface` message body. */
export interface A2uiDeleteSurface {
  /** The surface id. */
  surfaceId: string
}

/** One A2UI agent-to-renderer message: exactly one of the message keys. */
export interface A2uiMessage {
  /** The protocol version, `1.0`. */
  version?: string
  /** Creates a surface. */
  createSurface?: A2uiCreateSurface
  /** Adds or replaces components. */
  updateComponents?: A2uiUpdateComponents
  /** Writes the data model. */
  updateDataModel?: A2uiUpdateDataModel
  /** Removes a surface. */
  deleteSurface?: A2uiDeleteSurface
  /** Other message kinds, such as function calls, that draw nothing. */
  [property: string]: unknown
}

/** A surface already assembled: its components and data model. */
export interface A2uiSurface {
  /** The surface id. */
  surfaceId?: string
  /** The catalog the components resolve against. */
  catalogId?: string
  /** Every component of the surface, one of them with the id `root`. */
  components: A2uiComponent[]
  /** The data model bindings read from. */
  dataModel?: Record<string, unknown>
}

/** What `fromA2ui` reads: a message, a list of messages, a JSON Lines string, an A2UI sample (`{ messages }`) or an assembled surface. */
export type A2uiInput =
  A2uiMessage | A2uiMessage[] | string | { messages: A2uiMessage[] } | A2uiSurface

/** Options of `fromA2ui`. */
export interface A2uiOptions {
  /** The generative catalog; with it, only components it holds are drawn and text finds a component that takes text. */
  catalog?: GenerativeCatalog
  /** The surface to convert when the messages hold several; the first one otherwise. */
  surfaceId?: string
  /** The catalog id an agent uses to target Azion UI components directly. */
  catalogId?: string
  /** The deepest nesting converted. */
  maxDepth?: number
  /** The most nodes converted. */
  maxNodes?: number
}

/** How an A2UI basic-catalog component becomes an Azion UI node. */
export interface A2uiMapping {
  /** `text` becomes plain text, `layout` a layout or its children in order, `component` a node, `unsupported` an issue. */
  kind: 'text' | 'layout' | 'component' | 'unsupported'
  /** Azion UI component names, first one the catalog holds wins. */
  targets?: string[]
  /** Azion UI components for a Markdown heading, given a `level` prop; used only when the catalog holds one. */
  headings?: string[]
  /** The targets are used only when the catalog holds them; without a catalog the mapping falls back. */
  requiresCatalog?: boolean
  /** A2UI property name to Azion UI prop name. */
  props?: Record<string, string>
  /** Props set on every node of this mapping. */
  fixedProps?: Record<string, unknown>
  /** A2UI value to Azion UI value, per A2UI property; a value missing from the map is dropped. */
  values?: Record<string, Record<string, string>>
  /** Properties whose value must be a safe link. */
  links?: string[]
  /** A2UI properties that hold child ids. */
  childSlots?: string[]
  /** The A2UI property whose child's text becomes the `label` prop. */
  labelSlot?: string
  /** The node takes the A2UI `action`. */
  actionable?: boolean
  /** Why the component is not drawn. */
  reason?: string
}
