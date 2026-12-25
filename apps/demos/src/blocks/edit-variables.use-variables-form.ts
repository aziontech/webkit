import { useFilePicker } from '@aziontech/ui/use-file-picker'
import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
import {
  computed,
  type ComputedRef,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  nextTick,
  provide,
  readonly,
  type Ref,
  ref,
  toValue,
  useId,
  watch
} from 'vue'

import { VARIABLES_COPY, type VariablesCopy } from './edit-variables.variables-copy'
import {
  formatKey,
  parseEnvFile,
  parseJsonObject,
  parsePasted,
  type VariablesPair
} from './edit-variables.variables-format'
import type { VariablesDraft } from './edit-variables.vue'

const writable = <T>(source: Ref<T>) =>
  computed({
    get: () => source.value,
    set: (value: T) => {
      source.value = value
    }
  })

/** One key and value row of the drawer. */
export type VariablesEntry = {
  key: string
  id: number
  value: string
  secret: boolean
  visible: boolean
}

/** Why a key or value is not accepted. */
export type VariablesEntryProblem = { type: 'helper' | 'invalid' | 'required'; message: string }

export interface UseVariablesFormOptions {
  /** Keys already saved, which a new pair may not reuse. */
  existingKeys: MaybeRefOrGetter<string[]>
  /** True while the edited variable is a saved secret: its value may stay empty. */
  lockedSecret?: MaybeRefOrGetter<boolean>
  /** The block copy the validation messages read; English by default. */
  copy?: MaybeRefOrGetter<VariablesCopy>
}

export interface UseVariablesFormReturn {
  /** The id prefix of every field in the drawer. */
  formId: string
  /** The rows in the drawer. */
  entries: Ref<VariablesEntry[]>
  /** Form or JSON. */
  view: Ref<string>
  /** The text of the JSON view. */
  jsonText: Ref<string>
  /** Why the JSON view cannot be read; empty when it can. */
  jsonError: Ref<string>
  /** True once Save was pressed. */
  submitted: Ref<boolean>
  /** The rows that hold a key or a value. */
  filledEntries: ComputedRef<VariablesEntry[]>
  /** True when no row holds a key or a value. */
  noVariables: ComputedRef<boolean>
  /** True when the last row is filled, so another one may be added. */
  canAdd: ComputedRef<boolean>
  /** A new row. */
  createEntry: (key?: string, value?: string, secret?: boolean) => VariablesEntry
  /** The key problem of a row, shown once Save was pressed. */
  keyError: (entry: VariablesEntry) => VariablesEntryProblem | null
  /** The value problem of a row, shown once Save was pressed. */
  valueError: (entry: VariablesEntry) => VariablesEntryProblem | null
  /** Writes a key as the variable format: spaces to underscores, uppercase. */
  setKey: (entry: VariablesEntry, value: string) => void
  /** Turns pasted .env or JSON contents in an empty key into one row per variable. */
  pasteIntoKey: (event: ClipboardEvent, index: number) => void
  /** Changes the view, unless the JSON cannot be read: then it stays on JSON, returns false and keeps the text. */
  changeView: (next: string) => boolean
  /** The line numbers the last picked .env file had to skip. */
  skippedLines: Readonly<Ref<readonly number[]>>
  /** Reads a .env file into rows; the lines it cannot read are in `skippedLines`. */
  pickEnvFile: () => Promise<void>
  /** Replaces the values of listed keys and appends the other pairs. */
  mergePairs: (pairs: VariablesPair[]) => void
  /** Puts the form back to its first state with these rows. */
  reset: (seed: VariablesEntry[]) => void
  /** The filled rows as Save sends them; an edited secret left empty has no value, so it keeps the saved one. */
  drafts: () => VariablesDraft[]
  /** Validates after Save; focuses the first field in error and resolves false when invalid. */
  check: (form: HTMLFormElement | null) => Promise<boolean>
}

const REQUIRED_FIELD = ':is(input, textarea, button)[aria-required="true"]'

const isEmptyEntry = (entry: VariablesEntry) => !entry.key.trim() && !entry.value.trim()

const countKeys = (entries: VariablesEntry[]) =>
  entries.reduce((counts, entry) => {
    const key = entry.key.trim()
    counts.set(key, (counts.get(key) ?? 0) + 1)
    return counts
  }, new Map<string, number>())

function useEntryChecks(
  entries: Ref<VariablesEntry[]>,
  submitted: Ref<boolean>,
  options: UseVariablesFormOptions
) {
  const filledEntries = computed(() => entries.value.filter((entry) => !isEmptyEntry(entry)))
  const keyCounts = computed(() => countKeys(filledEntries.value))
  const duplicatedKeys = computed(() =>
    [...keyCounts.value].filter(([, count]) => count > 1).map(([key]) => key)
  )
  const copy = () => toValue(options.copy) ?? VARIABLES_COPY
  const keyError = (entry: VariablesEntry): VariablesEntryProblem | null => {
    if (!submitted.value || isEmptyEntry(entry)) return null
    const key = entry.key.trim()
    if (!key) return { type: 'required', message: copy().keyRequired }
    if (!/^[A-Z0-9_]+$/.test(key)) return { type: 'invalid', message: copy().keyFormat }
    if ((keyCounts.value.get(key) ?? 0) > 1)
      return { type: 'invalid', message: copy().keyDuplicated(duplicatedKeys.value.join(', ')) }
    if (toValue(options.existingKeys).includes(key))
      return { type: 'invalid', message: copy().keyExists(key) }
    return null
  }
  const keepsSecret = (entry: VariablesEntry) =>
    Boolean(toValue(options.lockedSecret) && entry.secret && entry.key.trim())
  const valueError = (entry: VariablesEntry): VariablesEntryProblem | null => {
    if (!submitted.value || isEmptyEntry(entry) || entry.value.trim() || keepsSecret(entry))
      return null
    return { type: 'required', message: copy().valueRequired }
  }
  const noVariables = computed(() => filledEntries.value.length === 0)
  const isValid = computed(
    () =>
      !noVariables.value &&
      filledEntries.value.every((entry) => !keyError(entry) && !valueError(entry))
  )
  const canAdd = computed(() => {
    const last = entries.value.at(-1)
    return Boolean(last?.key.trim() && last?.value.trim())
  })
  return { filledEntries, keyError, valueError, noVariables, isValid, canAdd }
}

function useJsonView(
  entries: Ref<VariablesEntry[]>,
  filledEntries: ComputedRef<VariablesEntry[]>,
  toEntries: (pairs: VariablesPair[], secrets?: Set<string>) => VariablesEntry[],
  createEntry: () => VariablesEntry,
  copy: () => VariablesCopy
) {
  const view = ref('Form')
  const jsonText = ref('{}')
  const jsonError = ref('')
  watch(view, (next) => {
    if (next === 'JSON') {
      jsonError.value = ''
      jsonText.value = JSON.stringify(
        Object.fromEntries(filledEntries.value.map((entry) => [entry.key.trim(), entry.value])),
        null,
        2
      )
      return
    }
    if (jsonError.value) return
    const secrets = new Set(
      filledEntries.value.filter((entry) => entry.secret).map((entry) => entry.key.trim())
    )
    const pairs = parseJsonObject(jsonText.value) ?? []
    entries.value = pairs.length ? toEntries(pairs, secrets) : [createEntry()]
  })
  watch(jsonText, (text) => {
    if (view.value !== 'JSON') return
    try {
      jsonError.value = parseJsonObject(text) ? '' : copy().jsonNotObject
    } catch {
      jsonError.value = copy().jsonInvalid
    }
  })
  const changeView = (next: string) => {
    if (next !== 'JSON' && view.value === 'JSON' && jsonError.value) return false
    view.value = next
    return true
  }
  return { view, jsonText, jsonError, changeView }
}

function useEntryImport(
  entries: Ref<VariablesEntry[]>,
  filledEntries: ComputedRef<VariablesEntry[]>,
  toEntries: (pairs: VariablesPair[]) => VariablesEntry[],
  createEntry: () => VariablesEntry
) {
  const envFilePicker = useFilePicker({ accept: '.env,.txt,text/plain' })
  const skippedLines = ref<number[]>([])
  const pasteIntoKey = (event: ClipboardEvent, index: number) => {
    const entry = entries.value[index]
    if (!entry || !isEmptyEntry(entry)) return
    const pairs = parsePasted(event.clipboardData?.getData('text/plain'))
    if (!pairs) return
    event.preventDefault()
    entries.value.splice(index, 1, ...toEntries(pairs))
  }
  const pickEnvFile = async (view: Ref<string>) => {
    const [file] = await envFilePicker.open()
    if (!file) return
    const { parsed, invalidLines } = parseEnvFile(await file.text())
    skippedLines.value = invalidLines
    if (!parsed.length && invalidLines.length) return
    view.value = 'Form'
    await nextTick()
    entries.value = [...filledEntries.value, ...toEntries(parsed)]
    if (!entries.value.length) entries.value = [createEntry()]
  }
  const mergePairs = (pairs: VariablesPair[]) => {
    const merged = filledEntries.value.map((entry) => {
      const pasted = pairs.find((pair) => pair.key === entry.key.trim())
      return pasted ? { ...entry, value: pasted.value } : entry
    })
    const known = new Set(merged.map((entry) => entry.key.trim()))
    entries.value = [...merged, ...toEntries(pairs.filter((pair) => !known.has(pair.key)))]
  }
  return { skippedLines, pasteIntoKey, pickEnvFile, mergePairs }
}

function useFormSubmit(
  view: Ref<string>,
  jsonError: Ref<string>,
  submitted: Ref<boolean>,
  valid: () => boolean
) {
  return async (form: HTMLFormElement | null) => {
    if (view.value === 'JSON') {
      if (jsonError.value) return false
      view.value = 'Form'
      await nextTick()
    }
    submitted.value = true
    if (valid()) return true
    if (await focusFirstInvalid(form)) return false
    form?.querySelector<HTMLElement>(REQUIRED_FIELD)?.focus()
    return false
  }
}

const toDrafts = (entries: VariablesEntry[], keepsSecret: boolean): VariablesDraft[] =>
  entries.map((entry) => ({
    key: entry.key.trim(),
    value: keepsSecret && entry.secret && !entry.value ? undefined : entry.value,
    secret: entry.secret
  }))

export function useVariablesForm(options: UseVariablesFormOptions): UseVariablesFormReturn {
  const formId = useId()
  let nextEntryId = 0
  const createEntry = (key = '', value = '', secret = false): VariablesEntry => ({
    key,
    id: (nextEntryId += 1),
    value,
    secret,
    visible: false
  })
  const toEntries = (pairs: VariablesPair[], secrets = new Set<string>()) =>
    pairs.map((pair) => createEntry(pair.key, pair.value, secrets.has(pair.key)))
  const submitted = ref(false)
  const entries = ref<VariablesEntry[]>([createEntry()])
  const checks = useEntryChecks(entries, submitted, options)
  const copy = () => toValue(options.copy) ?? VARIABLES_COPY
  const json = useJsonView(entries, checks.filledEntries, toEntries, createEntry, copy)
  const imports = useEntryImport(entries, checks.filledEntries, toEntries, createEntry)
  const check = useFormSubmit(json.view, json.jsonError, submitted, () => checks.isValid.value)
  const reset = (seed: VariablesEntry[]) => {
    entries.value = seed
    json.view.value = 'Form'
    json.jsonText.value = '{}'
    json.jsonError.value = ''
    imports.skippedLines.value = []
    submitted.value = false
  }
  return {
    formId,
    entries: writable(entries),
    submitted: writable(submitted),
    createEntry,
    setKey: (entry, value) => {
      entry.key = formatKey(value)
    },
    pasteIntoKey: imports.pasteIntoKey,
    skippedLines: readonly(imports.skippedLines),
    pickEnvFile: () => imports.pickEnvFile(json.view),
    mergePairs: imports.mergePairs,
    reset,
    drafts: () => toDrafts(checks.filledEntries.value, Boolean(toValue(options.lockedSecret))),
    check,
    ...json,
    ...checks
  }
}

const VariablesFormInjectionKey: InjectionKey<UseVariablesFormReturn> = Symbol('VariablesForm')

export function provideVariablesForm(form: UseVariablesFormReturn): void {
  provide(VariablesFormInjectionKey, form)
}

export function useVariablesFormContext(): UseVariablesFormReturn {
  const form = inject(VariablesFormInjectionKey, null)
  if (!form) throw new Error('useVariablesFormContext must be used within the variables drawer.')
  return form
}
