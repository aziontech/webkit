import { toast } from '@aziontech/ui/toast'
import {
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  onScopeDispose,
  reactive,
  toValue
} from 'vue'

import type { ResourceCopy } from './edit-resource.resource-copy'
import { useSettingsDraft, type UseSettingsDraftReturn } from './edit-resource.use-settings-draft'

/** What is wrong with one field, shown under it. */
export interface FieldProblem {
  /** Whether the value is missing, malformed, or only needs a hint. */
  type: 'helper' | 'invalid' | 'required'
  /** The sentence under the field. */
  message: string
}

/** The problems of a form, by field key. */
export type FieldProblems = Record<string, FieldProblem | undefined>

/** The title and description of a toast. */
export interface DeployToastText {
  /** The toast title. */
  title: string
  /** The sentence under the title. */
  description: string
}

/** The app's side of a settings page: its record, its save request and where to send the form. */
export interface SettingsRequest<T> {
  /** The saved record the form opens on. */
  record: T
  /** The app's save request is in flight. */
  loading: () => boolean
  /** Why the app's save failed; the edits are kept. */
  error: () => string
  /** Hands a valid form to the app, which sends the save. */
  submit: (event: Event, values: T) => void
}

export interface UseDeployOnSaveOptions {
  /** The id of the toast that follows the deployment. */
  toastId: string
  /** Prefix of the field ids: a field is `<prefix>-<key>`. */
  fieldPrefix: string
  /** The field keys in reading order; the first invalid one takes focus, and Edit returns to the first. */
  fieldOrder: string[]
  /** Records every problem of the form in the given map. */
  check: (problems: FieldProblems) => void
  /** The toast while the deployment runs. */
  loading: () => DeployToastText
  /** The toast once the deployment is live. */
  success: () => DeployToastText
  /** The block copy; the toast actions read their labels from it. */
  copy: MaybeRefOrGetter<ResourceCopy>
}

export interface UseDeployOnSaveReturn<T> {
  /** The editable copy of the record. */
  form: T
  /** The deployment is in flight. */
  saving: ComputedRef<boolean>
  /** The form differs from the deployed record. */
  dirty: ComputedRef<boolean>
  /** The problems the last save found, by field key. */
  errors: FieldProblems
  /** Drops the problem of one field once it is edited. */
  clear: (key: string) => void
  /** Validates, then hands the form to the app to deploy. */
  save: (event?: Event) => void
  /** Puts the deployed record back and drops every problem. */
  discard: () => void
  /** The leave guard of the form. */
  leave: UseSettingsDraftReturn<T>['leave']
}

function showLive(
  options: UseDeployOnSaveOptions,
  edit: () => void,
  redeploy: (event: MouseEvent) => void
): void {
  const { title, description } = options.success()
  toast.success(title, {
    id: options.toastId,
    description,
    duration: 0,
    closable: true,
    actions: [
      { label: toValue(options.copy).edit, onClick: edit },
      { label: toValue(options.copy).redeploy, onClick: redeploy }
    ]
  })
}

export function useDeployOnSave<T extends object>(
  request: SettingsRequest<T>,
  options: UseDeployOnSaveOptions
): UseDeployOnSaveReturn<T> {
  const errors = reactive<FieldProblems>({})
  const focusField = (key: string) =>
    nextTick(() => document.getElementById(`${options.fieldPrefix}-${key}`)?.focus())

  const clear = (key: string) => {
    delete errors[key]
  }
  const clearAll = () => Object.keys(errors).forEach(clear)

  const validate = () => {
    clearAll()
    options.check(errors)
    const first = options.fieldOrder.find((key) => errors[key])
    if (first) focusField(first)
    return Object.keys(errors).length === 0
  }

  const editAgain = () => {
    toast.dismiss(options.toastId)
    const [firstField] = options.fieldOrder
    if (firstField) focusField(firstField)
  }

  const draft = useSettingsDraft(request.record, {
    loading: request.loading,
    error: request.error,
    submit: request.submit,
    validate,
    onFailed: () => toast.dismiss(options.toastId),
    onStart: () => {
      const { title, description } = options.loading()
      toast.loading(title, { id: options.toastId, description })
    },
    onSaved: () => showLive(options, editAgain, (event) => draft.commit(event))
  })

  const discard = () => {
    draft.discard()
    clearAll()
  }

  onScopeDispose(() => toast.dismiss(options.toastId))

  return {
    form: draft.form,
    saving: draft.saving,
    dirty: draft.dirty,
    errors,
    clear,
    save: draft.save,
    discard,
    leave: draft.leave
  }
}
