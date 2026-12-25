<script setup lang="ts">
  import AccountUserProfile from '../account-user-profile.vue'
  import { sampleYears } from '../sample'
</script>

<template>
  <AccountUserProfile
    loading
    :selected-year="sampleYears[0]?.year"
  />
</template>
