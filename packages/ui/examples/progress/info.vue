<script setup>
  import Progress from '@aziontech/ui/progress'
</script>

<template>
  <Progress
    :value="45"
    severity="info"
    aria-label="Migrating acme-store to the new region"
  />
</template>
