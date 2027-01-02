<script setup>
  import StatTile from '@aziontech/ui/stat-tile'
</script>

<template>
  <StatTile
    label="Cache hit ratio"
    :value="96.2"
    unit="%"
    :delta="0"
    delta-label="vs previous 24 hours"
  />
</template>
