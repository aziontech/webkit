<script setup lang="ts">
  import { ref } from 'vue'

  import {
    sampleDefaults,
    sampleServices,
    sampleSettings
  } from '../blocks/account-deployment-settings.sample'
  import AccountDeploymentSettings, {
    type DeploymentSettingsDefaults,
    type DeploymentSettingsDefaultsValues,
    type DeploymentSettingsSetting
  } from '../blocks/account-deployment-settings.vue'
  import { account } from '../lib/store'

  const defaults = ref<DeploymentSettingsDefaults>({ ...sampleDefaults })
  const saving = ref(false)
  const loading = ref(false)
  const settings = ref<DeploymentSettingsSetting[]>(sampleSettings.map((item) => ({ ...item })))
  const pending = ref(false)
  let nextId = 1

  const apply = (change: (list: DeploymentSettingsSetting[]) => DeploymentSettingsSetting[]) => {
    pending.value = true
    setTimeout(() => {
      settings.value = change(settings.value)
      pending.value = false
    }, 700)
  }
  const added = (setting: DeploymentSettingsSetting) => ({ ...setting, id: `demo-${nextId++}` })

  const onCreate = (_event: Event, setting: DeploymentSettingsSetting) =>
    apply((list) => [...list, added(setting)])
  const onUpdate = (_event: Event, setting: DeploymentSettingsSetting) =>
    apply((list) => list.map((item) => (item.id === setting.id ? setting : item)))
  const onClone = (_event: Event, payload: { copy: DeploymentSettingsSetting }) =>
    apply((list) => [...list, added(payload.copy)])
  const onDelete = (_event: Event, setting: DeploymentSettingsSetting) =>
    apply((list) => list.filter((item) => item.id !== setting.id))

  const onSave = (_event: MouseEvent | KeyboardEvent, values: DeploymentSettingsDefaultsValues) => {
    saving.value = true
    setTimeout(() => {
      defaults.value = {
        bindingPolicy: values.bindingPolicy,
        deploymentPolicy: values.deploymentPolicy
      }
      saving.value = false
    }, 700)
  }

  const onRefresh = () => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }
</script>

<template>
  <AccountDeploymentSettings
    :settings="settings"
    :services="sampleServices"
    :defaults="defaults"
    :current-user="account.email"
    :loading="loading"
    :saving="saving"
    :pending="pending"
    @save="onSave"
    @refresh="onRefresh"
    @retry="onRefresh"
    @create="onCreate"
    @update="onUpdate"
    @clone="onClone"
    @delete="onDelete"
  />
</template>
