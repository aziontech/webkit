import {
  GENERATIVE_LIMITS,
  GENERATIVE_TEXT,
  generativeNodeState as nodeState,
  validateGenerativeTree as validateTree
} from '../catalog/generative.js'
import type {
  GenerativeCatalog,
  GenerativeIssue,
  GenerativeNode,
  GenerativeTree
} from './lib/generative-types'

export type {
  GenerativeAction,
  GenerativeCatalog,
  GenerativeCatalogEntry,
  GenerativeChildren,
  GenerativeIssue,
  GenerativeNode,
  GenerativeTree
} from './lib/generative-types'

/** Where a node stands: `valid` draws, `pending` is still streaming in, `invalid` cannot draw. */
export type GenerativeNodeStateName = 'valid' | 'pending' | 'invalid'

/** The state of one node and the issues behind it, with paths relative to the node. */
export interface GenerativeNodeState {
  /** Whether the node draws, waits for more stream or cannot draw. */
  state: GenerativeNodeStateName
  /** What is missing or wrong; empty when the node is valid. */
  issues: GenerativeIssue[]
}

/** Options of a validation. */
export interface GenerativeValidateOptions {
  /** The tree is still streaming: missing required props and truncated strings are not issues. */
  partial?: boolean
}

export { GENERATIVE_LIMITS, GENERATIVE_TEXT }

export function validateGenerativeTree(
  tree: GenerativeTree | unknown,
  catalog: GenerativeCatalog,
  options: GenerativeValidateOptions = {}
): GenerativeIssue[] {
  return validateTree(tree, catalog, options)
}

export function generativeNodeState(
  node: GenerativeNode | unknown,
  catalog: GenerativeCatalog,
  partial = false
): GenerativeNodeState {
  return nodeState(node, catalog, partial)
}

let loading: Promise<GenerativeCatalog> | null = null

export function loadGenerativeCatalog(): Promise<GenerativeCatalog> {
  loading ??= import('../../catalog/generative.json').then(
    (module) => module.default as unknown as GenerativeCatalog,
    (error: unknown) => {
      loading = null
      throw error
    }
  )
  return loading
}
