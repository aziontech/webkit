<script setup lang="ts">
  import { sampleNow, samplePlaceholders, sampleResponses } from '../sample'
  import SettingsCannedResponses from '../settings-canned-responses.vue'
</script>

<template>
  <SettingsCannedResponses
    :responses="sampleResponses"
    :placeholders="samplePlaceholders"
    :now="sampleNow"
    editor-open
    editing-key="cr-request-id"
    save-error="The response wasn't saved. Agents still insert the previous version; save again to apply your changes."
  />
</template>
