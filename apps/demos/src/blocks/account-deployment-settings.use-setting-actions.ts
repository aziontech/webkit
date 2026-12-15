import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
import { toast } from '@aziontech/ui/toast'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
  ref,
  toValue,
  watch,
  type WritableComputedRef
} from 'vue'

import type { SettingsRowData } from './account-deployment-settings.deployment-policies'
import type { DeploymentSettingsCopy } from './account-deployment-settings.deployment-settings-copy'
import type { DeploymentSettingsSetting } from './account-deployment-settings.vue'
import type { DeploymentSettingDraftValues } from './account-deployment-settings-deployment-setting-drawer.vue'

/** One row action the page hands to the app. */
export type DeploymentSettingAction =
  | { type: 'create'; setting: DeploymentSettingsSetting }
  | { type: 'update'; setting: DeploymentSettingsSetting }
  | { type: 'clone'; source: DeploymentSettingsSetting; setting: DeploymentSettingsSetting }
  | { type: 'delete'; setting: DeploymentSettingsSetting }

export interface UseSettingActionsOptions {
  /** The settings the table shows. */
  settings: MaybeRefOrGetter<DeploymentSettingsSetting[]>
  /** Who a change is stamped with. */
  author: MaybeRefOrGetter<string>
  /** The page copy. */
  copy: MaybeRefOrGetter<DeploymentSettingsCopy>
  /** The app is carrying out the last action. */
  pending: MaybeRefOrGetter<boolean>
  /** Why the last action failed; empty when it succeeded. */
  error: MaybeRefOrGetter<string>
  /** The page shows the sample: an action applies at once and toasts, instead of waiting for `pending`. */
  sample: MaybeRefOrGetter<boolean>
  /** Applies an action to the sample and returns it with the ids it produced. */
  apply: (action: DeploymentSettingAction) => DeploymentSettingAction
  /** Hands an action to the app. */
  send: (event: Event, action: DeploymentSettingAction) => void
  /** Opens the drawer on a setting to edit. */
  edit: (setting: DeploymentSettingsSetting) => void
}

export interface UseSettingActionsReturn {
  /** The row the delete dialog asks about. */
  deleting: ComputedRef<SettingsRowData | null>
  /** The delete dialog is open. */
  deleteOpen: WritableComputedRef<boolean>
  /** The delete dialog's text. */
  deleteDescription: ComputedRef<string>
  /** Sends the drawer's create or edit. */
  commitDraft: (event: Event, editingId: string, draft: DeploymentSettingDraftValues) => void
  /** Sends the confirmed delete. */
  remove: (event: Event) => void
  /** Routes a row menu choice. */
  onAction: (event: Event, value: DropdownMenuItemValue, row: SettingsRowData) => void
}

const toastSuccess = (text: DeploymentSettingsCopy, action: DeploymentSettingAction) => {
  const name = action.setting.name
  if (action.type === 'create')
    toast.success(text.settingCreated(name), { description: text.settingCreatedDescription })
  else if (action.type === 'update')
    toast.success(text.settingSaved(name), { description: text.settingSavedDescription })
  else if (action.type === 'clone')
    toast.success(text.settingCloned(name, action.source.name), {
      description: text.settingClonedDescription
    })
  else toast.success(text.settingDeleted(name))
}

const watchOutcome = (
  options: UseSettingActionsOptions,
  last: Ref<DeploymentSettingAction | null>,
  send: (event: Event, action: DeploymentSettingAction) => void
) =>
  watch(
    () => toValue(options.pending),
    (now, before) => {
      const action = last.value
      if (!before || now || !action) return
      const text = toValue(options.copy)
      const error = toValue(options.error)
      if (!error) {
        last.value = null
        toastSuccess(text, action)
        return
      }
      toast.error(text.actionFailed(action.setting.name), {
        description: error,
        action: { label: text.retry, onClick: (event: MouseEvent) => send(event, action) }
      })
    }
  )

const cloneOf = (source: DeploymentSettingsSetting, author: string): DeploymentSettingAction => ({
  type: 'clone',
  source,
  setting: {
    ...source,
    id: '',
    name: `${source.name}-copy`,
    system: false,
    updatedAt: new Date(),
    updatedBy: author
  }
})

const describeDelete = (text: DeploymentSettingsCopy, row: SettingsRowData | null) => {
  const count = row?.services.length ?? 0
  const name = row?.name ?? ''
  return count === 0 ? text.deleteUnusedDescription(name) : text.deleteBoundDescription(name, count)
}

export function useSettingActions(options: UseSettingActionsOptions): UseSettingActionsReturn {
  const copy = () => toValue(options.copy)
  const settingById = (id: string) => toValue(options.settings).find((item) => item.id === id)
  const last = ref<DeploymentSettingAction | null>(null)

  const wait = (event: Event, action: DeploymentSettingAction) => {
    last.value = action
    options.send(event, action)
  }

  watchOutcome(options, last, wait)

  const send = (event: Event, action: DeploymentSettingAction) => {
    if (!toValue(options.sample)) {
      wait(event, action)
      return
    }
    const done = options.apply(action)
    toastSuccess(copy(), done)
    options.send(event, done)
  }

  const commitDraft = (event: Event, editingId: string, draft: DeploymentSettingDraftValues) => {
    const values = { ...draft, updatedAt: new Date(), updatedBy: toValue(options.author) }
    const current = settingById(editingId)
    if (current) send(event, { type: 'update', setting: { ...current, ...values } })
    else send(event, { type: 'create', setting: { ...values, id: '', system: false } })
  }

  const deleting = ref<SettingsRowData | null>(null)
  const dialogOpen = ref(false)
  const deleteOpen = computed({
    get: () => dialogOpen.value,
    set: (open: boolean) => {
      dialogOpen.value = open
    }
  })
  const deleteDescription = computed(() => describeDelete(copy(), deleting.value))

  const remove = (event: Event) => {
    const setting = deleting.value ? settingById(deleting.value.id) : undefined
    deleteOpen.value = false
    if (setting) send(event, { type: 'delete', setting })
  }

  const onAction = (event: Event, value: DropdownMenuItemValue, row: SettingsRowData) => {
    const source = settingById(row.id)
    if (!source) return
    if (value === 'edit') options.edit(source)
    else if (value === 'clone') send(event, cloneOf(source, toValue(options.author)))
    else if (value === 'delete') {
      deleting.value = row
      deleteOpen.value = true
    }
  }

  return {
    deleting: computed(() => deleting.value),
    deleteOpen,
    deleteDescription,
    commitDraft,
    remove,
    onAction
  }
}
