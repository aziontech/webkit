/** An action a generated control asks the app to run; the app checks `name` against its allow-list before it runs anything. */
export interface GenerativeAction {
  /** The action's name, such as a tool name the app knows. */
  name: string
  /** The arguments, as JSON. */
  args?: Record<string, unknown>
}

/** One node of a generated view: a catalog component, its props as JSON, and its children. */
export interface GenerativeNode {
  /** The PascalCase name of a component in the generative catalog, such as `StatTile`. */
  component: string
  /** The component's props, as JSON. */
  props?: Record<string, unknown>
  /** Child nodes, or plain text, for components that take children. */
  children?: (GenerativeNode | string)[]
  /** A stable key, so a streamed node keeps its identity as it grows. */
  key?: string
  /** What the app runs when the reader activates the node; only actionable components take one. */
  action?: GenerativeAction
}

/** A generated view: the nodes drawn in order. */
export type GenerativeTree = GenerativeNode[]

/** What a component in the generative catalog accepts as children. */
export type GenerativeChildren = 'none' | 'text' | { components: string[] }

/** One component of the generative catalog. */
export interface GenerativeCatalogEntry {
  /** The component's export subpath, such as `stat-tile`. */
  name: string
  /** One plain sentence on when a model uses it. */
  description: string
  /** JSON Schema of the props a model may set. */
  props: Record<string, unknown>
  /** What it accepts as children. */
  children: GenerativeChildren
  /** It takes an `action` (a button). */
  actionable?: boolean
  /** Why a list prop holds more than the 50-item default, by prop path such as `lines`. */
  capReasons?: Record<string, string>
}

/** The generative catalog: every component a model may draw, by PascalCase name. */
export interface GenerativeCatalog {
  version: 1
  components: Record<string, GenerativeCatalogEntry>
}

/** One problem a validation found, at a JSON path such as `[0].children[1].props.value`. */
export interface GenerativeIssue {
  path: string
  message: string
}
