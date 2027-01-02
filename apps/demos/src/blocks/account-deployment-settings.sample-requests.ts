import { toast } from '@aziontech/ui/toast'
import { nextTick, onScopeDispose, reactive } from 'vue'

import {
  applySettingAction,
  servicesBoundTo,
  settingNameIn,
  withBindingPolicy,
  withEnvironmentBound
} from './account-deployment-settings.deployment-policies'
import { DEPLOYMENT_SETTINGS_COPY as copy } from './account-deployment-settings.deployment-settings-copy'
import { sampleCurrentUser, sampleDefaults, sampleServices, sampleSettings } from './account-deployment-settings.sample'
import type {
  DeploymentSettingsBinding,
  DeploymentSettingsDefaultsValues,
  DeploymentSettingsSetting
} from './account-deployment-settings.vue'

function useAnswer() {
  let timer: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => clearTimeout(timer))
  return (done: () => void) => {
    clearTimeout(timer)
    timer = setTimeout(done, 700)
  }
}

export function useSampleDeploymentSettings() {
  const page = reactive({
    settings: sampleSettings,
    services: sampleServices,
    defaults: sampleDefaults,
    currentUser: sampleCurrentUser,
    saving: false,
    pending: false,
    deleting: false
  })
  const answer = useAnswer()

  const change = (
    type: Parameters<typeof applySettingAction>[2],
    setting: DeploymentSettingsSetting
  ) => {
    const flag = type === 'delete' ? 'deleting' : 'pending'
    page[flag] = true
    answer(() => {
      const done = applySettingAction(page.settings, page.services, type, setting)
      page.settings = done.settings
      page.services = done.services
      page[flag] = false
    })
  }

  const save = (_event: Event, values: DeploymentSettingsDefaultsValues) => {
    const { applyToExisting, ...defaults } = values
    page.saving = true
    answer(async () => {
      if (applyToExisting)
        page.settings = withBindingPolicy(page.settings, defaults.bindingPolicy, page.currentUser)
      page.saving = false
      await nextTick()
      page.defaults = defaults
    })
  }

  const bind = ({ serviceId, environment, settingId }: DeploymentSettingsBinding) => {
    page.services = withEnvironmentBound(page.services, serviceId, environment, settingId)
    const service = page.services.find((item) => item.id === serviceId)?.name ?? ''
    const setting = settingNameIn(page.settings, settingId)
    const reach = servicesBoundTo(page.services, settingId).length
    const title = copy.rebound(service, environment, setting)
    if (reach > 1)
      toast.warning(title, { description: copy.reboundSharedDescription(setting, reach) })
    else toast.success(title, { description: copy.reboundDescription })
  }

  return {
    page,
    on: {
      save,
      bind,
      create: (_event: Event, setting: DeploymentSettingsSetting) => change('create', setting),
      update: (_event: Event, setting: DeploymentSettingsSetting) => change('update', setting),
      clone: (_event: Event, payload: { copy: DeploymentSettingsSetting }) =>
        change('clone', payload.copy),
      delete: (_event: Event, setting: DeploymentSettingsSetting) => change('delete', setting)
    }
  }
}
