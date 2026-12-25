import type { VariablesVariable } from '../edit-variables.vue'
import type { VariablesCopy } from './variables-copy'

/** A table row: the variable with its Plain or Secret type for the filter. */
export type VariablesRow = VariablesVariable & { type: string }

export const SECRET_MASK = '••••••••'

export const withType = (copy: VariablesCopy, variable: VariablesVariable): VariablesRow => ({
  ...variable,
  type: variable.secret ? copy.typeSecret : copy.typePlain
})
