<script setup lang="ts">
  import { sampleProfile } from '../sample'
  import SettingsForm from '../settings-form.vue'
</script>

<template>
  <SettingsForm
    :profile="sampleProfile"
    :default-draft="{ timezone: 'america-new_york' }"
    error="The request didn't reach the server. Your changes are kept."
  />
</template>
