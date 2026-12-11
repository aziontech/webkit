import type {
  GenerativeCatalog,
  GenerativeIssue,
  GenerativeNode,
  GenerativeTree
} from './lib/generative-types'
import {
  GENERATIVE_LIMITS,
  GENERATIVE_TEXT,
  generativeNodeState as nodeState,
  validateGenerativeTree as validateTree
} from './lib/generative-validate.js'
import { parsePartialJson } from './lib/partial-json'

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

function isGenerativeCatalog(value: unknown): value is GenerativeCatalog {
  return (
    typeof value === 'object' &&
    value !== null &&
    'version' in value &&
    value.version === 1 &&
    'components' in value &&
    typeof value.components === 'object'
  )
}

export function loadGenerativeCatalog(): Promise<GenerativeCatalog> {
  loading ??= import('../../catalog/generative.json').then(
    (module) => {
      const catalog: unknown = module.default
      if (!isGenerativeCatalog(catalog)) throw new Error('catalog/generative.json is not version 1')
      return catalog
    },
    (error: unknown) => {
      loading = null
      throw error
    }
  )
  return loading
}

export function generativeTreeOf(input: unknown, raw = ''): GenerativeTree {
  const value = input === undefined || input === null ? parsePartialJson(raw) : input
  const tree = value && typeof value === 'object' ? Reflect.get(value, 'tree') : undefined
  return Array.isArray(tree) ? (tree as GenerativeTree) : []
}
