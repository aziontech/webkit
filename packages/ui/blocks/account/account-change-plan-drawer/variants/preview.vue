<script setup lang="ts">
  import AccountChangePlanDrawer from '../account-change-plan-drawer.vue'
  import { useSampleUpgrade } from '../sample-requests'

  const { page, upgrade } = useSampleUpgrade()
</script>

<template>
  <AccountChangePlanDrawer
    v-bind="page"
    @upgrade="upgrade"
  />
</template>
