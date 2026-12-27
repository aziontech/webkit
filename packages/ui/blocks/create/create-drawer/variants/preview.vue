<script setup lang="ts">
  import CreateDrawer from '../create-drawer.vue'
  import { sampleDomainOptions } from '../sample'
</script>

<template>
  <CreateDrawer v-bind="sampleDomainOptions" />
</template>
