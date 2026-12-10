<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import StatusIndicator from '@aziontech/ui/status-indicator'

  import CloningWire from '../parts/cloning-wire.vue'
</script>

<template>
  <Card
    data-block="detail/detail-deployment-logs"
    :padded="false"
    class="w-full"
  >
    <template #header>
      <p class="truncate text-title-sm text-(--text-default)">Deployment</p>
      <StatusIndicator
        loading
        severity="info"
        label="Cloning"
      />
    </template>

    <template #default>
      <CloningWire
        repository="acme/web-app"
        destination="acme"
      />
    </template>
  </Card>
</template>
