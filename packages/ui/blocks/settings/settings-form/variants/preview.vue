<script setup lang="ts">
  import { sampleProfile } from '../sample'
  import SettingsForm from '../settings-form.vue'
</script>

<template>
  <SettingsForm :profile="sampleProfile" />
</template>
