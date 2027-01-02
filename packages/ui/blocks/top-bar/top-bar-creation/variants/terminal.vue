<script setup lang="ts">
  import { sampleAccount } from '../sample'
  import TopBarCreation from '../top-bar-creation.vue'
</script>

<template>
  <TopBarCreation
    :account="sampleAccount"
    back-href=""
    :breadcrumb="[]"
  />
</template>
