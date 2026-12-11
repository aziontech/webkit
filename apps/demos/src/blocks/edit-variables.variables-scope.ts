import { sampleScopeOptions } from './edit-variables.sample'
import type { VariablesCopy } from './edit-variables.variables-copy'
import type { VariablesScope } from './edit-variables.vue'

/** One resource a scope can select. */
export type VariablesScopeOption = { value: string; label: string }

/** One scope row of the drawer. */
export type VariablesScopeState = {
  type: string
  label: string
  plural: string
  placeholder: string
  enabled: boolean
  ids: string[]
  query: string
  options: VariablesScopeOption[]
}

const SCOPE_TYPES = [
  { type: 'global', labelKey: 'scopeGlobal', pluralKey: '' },
  { type: 'environment', labelKey: 'scopeEnvironment', pluralKey: 'scopeEnvironments' },
  { type: 'project', labelKey: 'scopeProject', pluralKey: 'scopeProjects' },
  { type: 'service', labelKey: 'scopeService', pluralKey: 'scopeServices' },
  { type: 'policy', labelKey: 'scopePolicy', pluralKey: 'scopePolicies' }
] as const satisfies readonly {
  type: string
  labelKey: keyof VariablesCopy
  pluralKey: keyof VariablesCopy | ''
}[]

const scopeWords = (copy: VariablesCopy) =>
  SCOPE_TYPES.map((scope) => ({
    type: scope.type,
    label: copy[scope.labelKey],
    plural: scope.pluralKey ? copy[scope.pluralKey] : ''
  }))

export const createScopes = (copy: VariablesCopy): VariablesScopeState[] =>
  scopeWords(copy).map((scope) => ({
    ...scope,
    placeholder: scope.plural ? copy.scopePlaceholder(scope.plural) : '',
    enabled: scope.type === 'global',
    ids: [],
    query: '',
    options: sampleScopeOptions[scope.type] ?? []
  }))

export const scopesFor = (copy: VariablesCopy, scope: VariablesScope[]): VariablesScopeState[] =>
  createScopes(copy).map((item) => {
    const ids = (scope ?? []).filter((entry) => entry.type === item.type).map((entry) => entry.id)
    return item.type === 'global'
      ? { ...item, enabled: ids.length > 0 }
      : { ...item, enabled: ids.length > 0, ids }
  })

export const setScopeEnabled = (
  scopes: VariablesScopeState[],
  scope: VariablesScopeState,
  enabled: boolean
): void => {
  if (scope.type === 'global') return
  scope.enabled = enabled
  scope.ids = enabled ? scope.options.map((option) => option.value) : []
  scope.query = ''
  const [global] = scopes
  if (!global) return
  global.enabled = !scopes.some((item) => item.type !== 'global' && item.enabled)
}

export const scopeMissing = (scope: VariablesScopeState): boolean =>
  scope.enabled && scope.type !== 'global' && scope.ids.length === 0

export const scopeDisplay =
  (copy: VariablesCopy, scope: VariablesScopeState) =>
  (ids: unknown[]): string => {
    if (!ids?.length) return ''
    if (ids.length > 1) return copy.scopeSelected(ids.length, scope.plural)
    return scope.options.find((option) => option.value === ids[0])?.label ?? String(ids[0])
  }

export const visibleScopeOptions = (scope: VariablesScopeState): VariablesScopeOption[] => {
  const query = scope.query.trim().toLowerCase()
  if (!query) return scope.options
  return scope.options.filter((option) => option.label.toLowerCase().includes(query))
}

export const scopePayload = (scopes: VariablesScopeState[]): VariablesScope[] =>
  scopes.flatMap((scope) => {
    if (!scope.enabled) return []
    if (scope.type === 'global') return [{ type: 'global', id: '', name: '' }]
    return scope.ids.map((id) => ({
      type: scope.type,
      id,
      name: scope.options.find((option) => option.value === id)?.label ?? id
    }))
  })

const scopeDetail = (copy: VariablesCopy, type: string, names: string[], pluralName: string) => {
  if (type === 'global') return ''
  return names.length === 1 ? (names[0] ?? '') : copy.scopeCount(names.length, pluralName)
}

export const scopeSummary = (
  copy: VariablesCopy,
  scope: VariablesScope[] | undefined
): { label: string; detail: string }[] =>
  scopeWords(copy)
    .map((entry) => ({
      ...entry,
      names: (scope ?? []).filter((item) => item.type === entry.type).map((item) => item.name)
    }))
    .filter((entry) => entry.names.length > 0)
    .map((group) => ({
      label: group.label,
      detail: scopeDetail(copy, group.type, group.names, group.plural)
    }))
