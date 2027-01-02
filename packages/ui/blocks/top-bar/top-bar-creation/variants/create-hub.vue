<script setup lang="ts">
  import { sampleAccount } from '../sample'
  import TopBarCreation from '../top-bar-creation.vue'
</script>

<template>
  <TopBarCreation
    :account="sampleAccount"
    back-href="/home"
    back-label="Back to home"
    :breadcrumb="[{ label: 'Creation Center', active: true }]"
  />
</template>
