<script setup>
  import StatTile from '@aziontech/ui/stat-tile'
</script>

<template>
  <StatTile
    label="Data transferred"
    :value="842"
    unit="GB"
    :delta="8.2"
    delta-label="vs previous 24 hours"
  />
</template>
