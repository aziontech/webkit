import { useUnsavedChanges, type UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'
import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  reactive,
  readonly,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import type { EnvironmentCopy } from './detail-environment.environment-copy'
import {
  allowlistEntries,
  type EnvironmentSettingsErrors,
  environmentSettingsErrors
} from './detail-environment.environment-vocabulary'
import type {
  EnvironmentBranchMode,
  EnvironmentDeploymentPolicy,
  EnvironmentRobotsPolicy,
  EnvironmentSettings
} from './detail-environment.vue'

export interface EnvironmentForm {
  /** The Name field. */
  name: string
  /** The Description field. */
  description: string
  /** The Deployment policy picked. */
  deploymentPolicy: EnvironmentDeploymentPolicy
  /** The Search engines choice. */
  robotsPolicy: EnvironmentRobotsPolicy
  /** The IP allowlist switch. */
  allowlistOn: boolean
  /** The allowlist as typed, one entry per line. */
  allowlist: string
  /** The branch tracking switch. */
  trackingOn: boolean
  /** How the branch name is matched. */
  trackingMode: EnvironmentBranchMode
  /** The branch name or pattern. */
  trackingBranch: string
}

export interface UseEnvironmentDraftOptions {
  record: MaybeRefOrGetter<EnvironmentSettings>
  draft: MaybeRefOrGetter<Partial<EnvironmentSettings> | undefined>
  saving: MaybeRefOrGetter<boolean>
  saveError: MaybeRefOrGetter<string>
  takenNames: MaybeRefOrGetter<string[]>
  copy: MaybeRefOrGetter<EnvironmentCopy>
  formEl: Ref<HTMLElement | null>
  onSave: (values: EnvironmentSettings) => void
}

export interface UseEnvironmentDraftReturn {
  form: EnvironmentForm
  errors: ComputedRef<EnvironmentSettingsErrors>
  dirty: ComputedRef<boolean>
  policyChanged: ComputedRef<boolean>
  submitted: Readonly<Ref<boolean>>
  save: () => Promise<void>
  discard: () => void
  guard: UseUnsavedChangesReturn<EnvironmentForm>
}

const toForm = (settings: EnvironmentSettings): EnvironmentForm => ({
  name: settings.name,
  description: settings.description,
  deploymentPolicy: settings.deploymentPolicy,
  robotsPolicy: settings.robotsPolicy,
  allowlistOn: settings.ipAllowlist.length > 0,
  allowlist: settings.ipAllowlist.join('\n'),
  trackingOn: settings.branchTracking !== null,
  trackingMode: settings.branchTracking?.mode ?? 'branch_is',
  trackingBranch: settings.branchTracking?.branch ?? ''
})

const toSettings = (form: EnvironmentForm): EnvironmentSettings => ({
  name: form.name.trim(),
  description: form.description.trim(),
  deploymentPolicy: form.deploymentPolicy,
  robotsPolicy: form.robotsPolicy,
  ipAllowlist: form.allowlistOn ? allowlistEntries(form.allowlist) : [],
  branchTracking: form.trackingOn
    ? { mode: form.trackingMode, branch: form.trackingBranch.trim() }
    : null
})

const followRecord = (
  form: EnvironmentForm,
  guard: UseUnsavedChangesReturn<EnvironmentForm>,
  options: UseEnvironmentDraftOptions
) => {
  const applyDraft = () => {
    const draft = toValue(options.draft)
    if (draft) Object.assign(form, toForm({ ...toSettings(form), ...draft }))
  }
  guard.commit(structuredClone({ ...form }))
  applyDraft()
  watch(() => toValue(options.draft), applyDraft)
  watch(
    () => toValue(options.record),
    (record) => {
      const saved = toForm(record)
      if (!guard.isDirty.value) Object.assign(form, saved)
      guard.commit(structuredClone(saved))
    }
  )
}

export function useEnvironmentDraft(
  options: UseEnvironmentDraftOptions
): UseEnvironmentDraftReturn {
  const form = reactive(toForm(toValue(options.record)))
  const submitted = ref(false)
  const guard = useUnsavedChanges(() => form as EnvironmentForm, {
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  followRecord(form, guard, options)

  const errors = computed(() =>
    submitted.value
      ? environmentSettingsErrors(
          toSettings(form),
          form.allowlistOn,
          toValue(options.takenNames),
          toValue(options.copy)
        )
      : {}
  )
  const policyChanged = computed(
    () => form.deploymentPolicy !== guard.baseline.value.deploymentPolicy
  )

  watch(
    () => toValue(options.saving),
    (now, before) => {
      if (before && !now && !toValue(options.saveError)) {
        guard.commit()
        submitted.value = false
      }
    }
  )

  const save = async () => {
    if (toValue(options.saving) || !guard.isDirty.value) return
    submitted.value = true
    if (Object.keys(errors.value).length) {
      await nextTick()
      focusFirstInvalid(options.formEl.value)
      return
    }
    options.onSave(toSettings(form))
  }

  const discard = () => {
    guard.discard()
    submitted.value = false
  }

  return {
    form,
    errors,
    dirty: guard.isDirty,
    policyChanged,
    submitted: readonly(submitted),
    save,
    discard,
    guard
  }
}
