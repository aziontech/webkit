<script setup lang="ts">
  import AccountHierarchy from '../account-hierarchy.vue'
  import { useSampleHierarchy } from '../sample-requests'

  const { page, on } = useSampleHierarchy()
</script>

<template>
  <AccountHierarchy
    v-bind="page"
    v-on="on"
  />
</template>
