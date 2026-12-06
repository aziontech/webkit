import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
import { reactive, type Ref, watch } from 'vue'

import type { VersionDetailSettings } from '../detail-version.vue'

const copy = (settings: VersionDetailSettings): VersionDetailSettings => ({
  ...settings,
  modules: { ...settings.modules }
})
const same = (a: VersionDetailSettings, b: VersionDetailSettings) =>
  JSON.stringify(a) === JSON.stringify(b)

export interface UseVersionSettingsOptions {
  /** The `settings` model the form edits. */
  model: Ref<VersionDetailSettings>
  /** The last saved settings, the leave guard's baseline; undefined commits on save. */
  saved: () => VersionDetailSettings | undefined
  /** Id of the viewed version; a switch takes a new baseline. */
  viewedId: () => string
  /** Whether the settings can be edited, so leaving asks first. */
  editable: () => boolean
}

export interface UseVersionSettingsReturn {
  /** The form the Settings tab edits; every edit updates the model. */
  form: VersionDetailSettings
  /** The leave guard over the form, its baseline the last saved settings. */
  leaveGuard: UseLeaveGuardReturn<VersionDetailSettings>
  /** A copy of the form for the save event; without saved settings it also commits them. */
  snapshot: () => VersionDetailSettings
}

export function useVersionSettings(options: UseVersionSettingsOptions): UseVersionSettingsReturn {
  const form = reactive<VersionDetailSettings>(copy(options.model.value))
  const leaveGuard = useLeaveGuard(() => copy(form), {
    enabled: options.editable,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  watch(
    options.model,
    (next) => {
      if (!same(next, form)) Object.assign(form, copy(next))
    },
    { deep: true }
  )
  watch(
    form,
    () => {
      if (!same(form, options.model.value)) options.model.value = copy(form)
    },
    { deep: true }
  )
  watch(
    [options.saved, options.viewedId],
    ([saved]) => leaveGuard.commit(copy(saved ?? options.model.value)),
    { immediate: true, deep: true }
  )

  const snapshot = () => {
    if (!options.saved()) leaveGuard.commit(copy(form))
    return copy(form)
  }

  return { form, leaveGuard, snapshot }
}
