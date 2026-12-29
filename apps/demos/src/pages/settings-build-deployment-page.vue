<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { nextTick, ref } from 'vue'

  import {
    applySettingAction,
    servicesBoundTo,
    settingNameIn,
    withBindingPolicy,
    withEnvironmentBound
  } from '../blocks/account-deployment-settings.deployment-policies'
  import { DEPLOYMENT_SETTINGS_COPY } from '../blocks/account-deployment-settings.deployment-settings-copy'
  import AccountDeploymentSettings, {
    type DeploymentSettingsBinding,
    type DeploymentSettingsDefaultsValues,
    type DeploymentSettingsSetting
  } from '../blocks/account-deployment-settings.vue'
  import { deploymentDefaults, deploymentServices, deploymentSettings } from '../lib/account'
  import { useMockRequest, useMockSave } from '../lib/mock-request'
  import { account } from '../lib/store'

  type SettingChange = Parameters<typeof applySettingAction>[2]

  const saving = ref(false)
  const { loading, run } = useMockRequest(600)

  const apply = (type: SettingChange, setting: DeploymentSettingsSetting) => {
    const done = applySettingAction(
      deploymentSettings.value,
      deploymentServices.value,
      type,
      setting
    )
    deploymentSettings.value = done.settings
    deploymentServices.value = done.services
  }

  const { loading: pending, run: runChange } = useMockSave()
  const { loading: deleting, run: runDelete } = useMockSave()

  const onSave = (_event: MouseEvent | KeyboardEvent, values: DeploymentSettingsDefaultsValues) => {
    const { applyToExisting, ...defaults } = values
    saving.value = true
    setTimeout(async () => {
      if (applyToExisting) {
        deploymentSettings.value = withBindingPolicy(
          deploymentSettings.value,
          defaults.bindingPolicy,
          account.email
        )
      }
      saving.value = false
      await nextTick()
      deploymentDefaults.value = defaults
    }, 700)
  }

  const onBind = ({ serviceId, environment, settingId }: DeploymentSettingsBinding) => {
    deploymentServices.value = withEnvironmentBound(
      deploymentServices.value,
      serviceId,
      environment,
      settingId
    )
    const service = deploymentServices.value.find((item) => item.id === serviceId)?.name ?? ''
    const setting = settingNameIn(deploymentSettings.value, settingId)
    const reach = servicesBoundTo(deploymentServices.value, settingId).length
    const title = DEPLOYMENT_SETTINGS_COPY.rebound(service, environment, setting)
    if (reach > 1) {
      toast.warning(title, {
        description: DEPLOYMENT_SETTINGS_COPY.reboundSharedDescription(setting, reach),
        closable: true
      })
      return
    }
    toast.success(title, {
      description: DEPLOYMENT_SETTINGS_COPY.reboundDescription,
      closable: true
    })
  }
</script>

<template>
  <AccountDeploymentSettings
    :settings="deploymentSettings"
    :services="deploymentServices"
    :defaults="deploymentDefaults"
    :current-user="account.email"
    :loading="loading"
    :saving="saving"
    :pending="pending"
    :deleting="deleting"
    @save="onSave"
    @bind="onBind"
    @refresh="run()"
    @retry="run()"
    @create="(_event, setting) => runChange(() => apply('create', setting))"
    @update="(_event, setting) => runChange(() => apply('update', setting))"
    @clone="(_event, payload) => runChange(() => apply('clone', payload.copy))"
    @delete="(_event, setting) => runDelete(() => apply('delete', setting))"
  />
</template>
