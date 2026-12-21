<script setup lang="ts">
  import { ref } from 'vue'
  import { onBeforeRouteLeave } from 'vue-router'

  import SettingsGeneral, { type GeneralSettings } from '../blocks/settings-general.vue'
  import { generalSettings } from '../lib/account'
  import { useMockRequest } from '../lib/mock-request'
  import { organizationAccents } from '../lib/organization-marks'
  import { settings } from '../lib/settings'
  import { currentOrganization, renameAccount } from '../lib/workspaces'

  const organization = currentOrganization.value
  const general = ref<GeneralSettings>({
    ...generalSettings.value,
    organizationName: organization?.name ?? generalSettings.value.organizationName,
    accentColor:
      (organization && organizationAccents[organization.id]) ?? generalSettings.value.accentColor,
    language: settings.locale
  })
  const pageEl = ref<InstanceType<typeof SettingsGeneral> | null>(null)
  const save = useMockRequest(900)

  onBeforeRouteLeave(() => pageEl.value?.confirmLeave() ?? true)

  const onSubmit = (_event: Event, values: GeneralSettings) => {
    save.run(() => {
      general.value = { ...values }
      generalSettings.value = { ...values }
      if (organization) {
        renameAccount(organization.id, values.organizationName.trim())
        organizationAccents[organization.id] = values.accentColor
      }
      settings.locale = values.language
    })
  }
</script>

<template>
  <SettingsGeneral
    ref="pageEl"
    v-model:theme="settings.theme"
    v-model:keyboard-shortcuts="settings.shortcuts"
    :settings="general"
    :saving="save.loading.value"
    @submit="onSubmit"
  />
</template>
