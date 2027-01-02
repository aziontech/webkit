<script setup lang="ts">
  import ProfilePage, { type ProfileProps } from '../parts/profile-page.vue'
  import { sampleProfileAccount, sampleSourceControls } from '../sample'

  const props = withDefaults(defineProps<ProfileProps>(), {
    profile: () => sampleProfileAccount,
    sourceControls: () => sampleSourceControls
  })
</script>

<template>
  <ProfilePage
    data-block="settings/settings-form"
    v-bind="props"
  />
</template>
