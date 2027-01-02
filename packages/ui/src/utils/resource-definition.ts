import type { CollectionFetchParams, CollectionFetchResult } from '../composables/use-collection'
import type { Severity } from './severity'

/** The noun of a resource in each form the copy needs, written by a person; no code changes its case. */
export interface ResourceNoun {
  /** Title-case singular, for headings and buttons: Network List. */
  singular: string
  /** Sentence-case singular, inside a sentence: network list. */
  lower: string
  /** Title-case plural, for the list heading and the rail: Network Lists. */
  plural: string
  /** Sentence-case plural, inside a sentence: network lists. */
  pluralLower: string
}

/** The cell recipe of a column, from the Tables pattern. */
export type ResourceCellRecipe =
  | 'name-link'
  | 'id'
  | 'status'
  | 'time'
  | 'link'
  | 'reference'
  | 'domain'
  | 'tags'
  | 'text'

/** One column of the resource's list. */
export interface ResourceColumn<T extends object> {
  /** The record field the column shows. */
  key: keyof T & string
  /** Column header. */
  header: string
  /** How the cell renders the value. */
  cell: ResourceCellRecipe
  /** The header sorts the list. */
  sortable?: boolean
  /** Hidden until the person shows it in the table preferences. */
  hidden?: boolean
  /** Stays on a narrow table. */
  narrow?: boolean
}

/** What an API code reads as: its label and, for a status, its severity. */
export interface ResourceCode {
  /** The words the person reads in place of the code. */
  label: string
  /** The colour of a status tag. */
  severity?: Severity
}

/** A filter property the server can apply. */
export interface ResourceFilter<T extends object> {
  /** The record field the property filters. */
  key: keyof T & string
  /** The property name in the filter. */
  label: string
  /** The values the filter offers; left out, the person types one. */
  options?: string[]
}

/** One action of the row menu. */
export interface ResourceRowAction {
  /** The value the row-action event carries. */
  value: string
  /** Menu item label. */
  label: string
  /** Destructive: drawn in danger and confirmed before it runs. */
  danger?: boolean
}

/** One way to create the first resource, shown on the first-use page. */
export interface ResourceFirstUseMethod {
  /** Method title. */
  title: string
  /** One sentence on when to pick it. */
  description: string
  /** Its action label. */
  actionLabel: string
}

/** The control a form field takes, from the Forms pattern. */
export type ResourceFieldControl =
  | 'input'
  | 'textarea'
  | 'number'
  | 'select'
  | 'radio-group'
  | 'switch'
  | 'checkbox'
  | 'multi-select'
  | 'combobox'
  | 'date'
  | 'password'
  | 'code'
  | 'key-value'

/** One field of the resource's form. */
export interface ResourceField<F extends object> {
  /** The form value it edits. */
  key: keyof F & string
  /** Field label. */
  label: string
  /** The control that edits it. */
  control: ResourceFieldControl
  /** Help text under the field. */
  description?: string
  /** The value is required. */
  required?: boolean
}

/** One section of the resource's form. */
export interface ResourceFormSection<F extends object> {
  /** Section legend. */
  title: string
  /** One sentence under the legend. */
  description?: string
  /** Folded under Advanced settings. */
  advanced?: boolean
  /** The fields, in order. */
  fields: ResourceField<F>[]
}

/** What a shared console engine needs to draw one resource on the generic blocks. */
export interface ResourceDefinition<T extends object, F extends object = T> {
  /** Route segment and storage key of the resource: network-lists. */
  id: string
  /** The noun in its four forms. */
  noun: ResourceNoun
  /** The one-line description under the list heading. */
  description: string
  /** The documentation page the list heading links to. */
  documentationHref?: string
  /** The list columns, in order; the first is the name link. */
  columns: ResourceColumn<T>[]
  /** Labels and severities of the coded fields, by field then code. */
  codes?: { [K in keyof T & string]?: Record<string, ResourceCode> }
  /** The filter properties the server applies. */
  filters: ResourceFilter<T>[]
  /** The row menu. */
  rowActions: ResourceRowAction[]
  /** What the list says when no resource matches the filters, and when there is none. */
  empty: { title: string; description: string }
  /** The ways to create the first resource. */
  firstUse: ResourceFirstUseMethod[]
  /** The sentence of consequence in the delete dialog. */
  deleteConsequence: string
  /** The create and settings form. */
  form: ResourceFormSection<F>[]
  /** Loads one page of the list in server mode. */
  fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<T>>
}

function definitionErrors<T extends object, F extends object>(
  definition: ResourceDefinition<T, F>
): string[] {
  const errors: string[] = []
  const { noun, columns, form } = definition
  if (Object.values(noun).some((text) => !text.trim())) errors.push('every noun form is written')
  if (columns[0]?.cell !== 'name-link') errors.push('the first column is the name link')
  const keys = columns.map((column) => column.key)
  if (new Set(keys).size !== keys.length) errors.push('each column shows a different field')
  const fields = form.flatMap((section) => section.fields.map((field) => field.key))
  if (new Set(fields).size !== fields.length) errors.push('each form field edits a different key')
  if (!definition.deleteConsequence.trim()) errors.push('the delete dialog states the consequence')
  return errors
}

export function defineResource<T extends object, F extends object = T>(
  definition: ResourceDefinition<T, F>
): Readonly<ResourceDefinition<T, F>> {
  const errors = definitionErrors(definition)
  if (errors.length) {
    throw new Error(`Resource "${definition.id}" is incomplete: ${errors.join('; ')}.`)
  }
  return Object.freeze(definition)
}

export function resourceCode<T extends object, F extends object>(
  definition: ResourceDefinition<T, F>,
  key: keyof T & string,
  code: string
): ResourceCode {
  return definition.codes?.[key]?.[code] ?? { label: code }
}
