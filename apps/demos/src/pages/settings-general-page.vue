<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleGeneralSettings } from '../blocks/settings-general.sample'
  import SettingsGeneral, { type GeneralSettings } from '../blocks/settings-general.vue'
  import { CURRENT_ORGANIZATION_ID, organizationAccents } from '../lib/organization-marks'
  import { settings } from '../lib/settings'

  const general = ref<GeneralSettings>({
    ...sampleGeneralSettings,
    accentColor: organizationAccents[CURRENT_ORGANIZATION_ID] ?? sampleGeneralSettings.accentColor,
    language: settings.locale
  })
  const saving = ref(false)

  const onSubmit = (_event: Event, values: GeneralSettings) => {
    saving.value = true
    setTimeout(() => {
      general.value = values
      settings.locale = values.language
      organizationAccents[CURRENT_ORGANIZATION_ID] = values.accentColor
      saving.value = false
    }, 900)
  }
</script>

<template>
  <SettingsGeneral
    :settings="general"
    :saving="saving"
    @submit="onSubmit"
  />
</template>
