<script setup lang="ts">
  import { ref } from 'vue'

  import AccountChangePlanDrawer from '../account-change-plan-drawer.vue'
  import { useSampleUpgrade } from '../sample-requests'

  const { page, upgrade } = useSampleUpgrade()
  const open = ref(true)
  page.declined = true
</script>

<template>
  <AccountChangePlanDrawer
    v-bind="page"
    v-model:upgrade-open="open"
    @upgrade="upgrade"
  />
</template>
