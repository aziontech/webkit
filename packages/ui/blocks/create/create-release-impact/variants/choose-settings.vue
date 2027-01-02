<script setup lang="ts">
  import ChooseSettingsPage from '../parts/choose-settings-page.vue'
  import { sampleSelectedSettings, sampleSettingsGroups } from '../sample'
</script>

<template>
  <ChooseSettingsPage
    :groups="sampleSettingsGroups"
    :default-selected="sampleSelectedSettings"
  />
</template>
