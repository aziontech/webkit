<script setup lang="ts">
  import { ref } from 'vue'

  import AccountHierarchy from '../account-hierarchy.vue'
  import { useSampleHierarchy } from '../sample-requests'

  const { page, on } = useSampleHierarchy()
  const selectedKeys = ref(['ws-30418'])
</script>

<template>
  <AccountHierarchy
    v-bind="page"
    v-model:selected-keys="selectedKeys"
    v-on="on"
  />
</template>
