<script setup lang="ts">
  import { ref } from 'vue'

  import {
    sampleDefaults,
    sampleServices,
    sampleSettings
  } from '../blocks/account-deployment-settings.sample'
  import AccountDeploymentSettings, {
    type DeploymentSettingsDefaults,
    type DeploymentSettingsDefaultsValues
  } from '../blocks/account-deployment-settings.vue'
  import { account } from '../lib/store'

  const defaults = ref<DeploymentSettingsDefaults>({ ...sampleDefaults })
  const saving = ref(false)
  const loading = ref(false)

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
    :settings="sampleSettings"
    :services="sampleServices"
    :defaults="defaults"
    :current-user="account.email"
    :loading="loading"
    :saving="saving"
    @save="onSave"
    @refresh="onRefresh"
  />
</template>
