import { ref } from 'vue'

import { sampleNow, sampleVariables } from '../blocks/edit-variables.sample'
import type { VariablesSavePayload, VariablesVariable } from '../blocks/edit-variables.vue'
import { account } from './store'

export const variables = ref<VariablesVariable[]>([...sampleVariables])

let nextId = sampleVariables.length

const edited = () => ({
  lastEditor: account.name,
  lastEditorAvatar: '',
  lastModified: sampleNow
})

const newVariable = (key: string, value: string, secret: boolean): VariablesVariable => {
  nextId += 1
  return { id: `v-${String(nextId).padStart(3, '0')}`, key, value, secret, ...edited() }
}

export function saveVariables({ variable, values }: VariablesSavePayload) {
  if (!variable) {
    const created = values.map(({ key, value, secret }) => newVariable(key, value ?? '', secret))
    variables.value = [...created, ...variables.value]
    return
  }
  const [draft] = values
  if (!draft) return
  variables.value = variables.value.map((row) =>
    row.id === variable.id
      ? {
          ...row,
          key: draft.key,
          value: draft.value ?? row.value,
          secret: draft.secret,
          ...edited()
        }
      : row
  )
}

export function cloneVariable(variable: VariablesVariable): string {
  const taken = new Set(variables.value.map((row) => row.key))
  let key = `${variable.key}_COPY`
  for (let n = 2; taken.has(key); n += 1) key = `${variable.key}_COPY_${n}`
  variables.value = [newVariable(key, variable.value, variable.secret), ...variables.value]
  return key
}

export function deleteVariable(id: string) {
  variables.value = variables.value.filter((row) => row.id !== id)
}
