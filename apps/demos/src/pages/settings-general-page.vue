<script setup lang="ts">
  import { ref } from 'vue'
  import { onBeforeRouteLeave } from 'vue-router'

  import { sampleGeneralSettings } from '../blocks/settings-general.sample'
  import SettingsGeneral, { type GeneralSettings } from '../blocks/settings-general.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { settings } from '../lib/settings'

  const general = ref<GeneralSettings>({ ...sampleGeneralSettings, language: settings.locale })
  const pageEl = ref<InstanceType<typeof SettingsGeneral> | null>(null)
  const save = useMockRequest(900)

  onBeforeRouteLeave(() => pageEl.value?.confirmLeave() ?? true)

  const onSubmit = (_event: Event, values: GeneralSettings) => {
    save.run(() => {
      general.value = { ...values }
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
