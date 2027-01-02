<script setup lang="ts">
  import CreateDrawer from '../create-drawer.vue'
  import { sampleDomainOptions } from '../sample'
</script>

<template>
  <CreateDrawer
    v-bind="sampleDomainOptions"
    default-open
    :default-values="{ domain: 'acme-store', environment: 'Production' }"
    error="acme-store.azion.app wasn't added. The request timed out; your values are kept."
  />
</template>
