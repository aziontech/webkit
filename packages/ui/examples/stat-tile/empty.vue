<script setup>
  import StatTile from '@aziontech/ui/stat-tile'

  const emptyTrend = Array.from({ length: 12 }, () => null)
</script>

<template>
  <div class="grid w-full gap-(--spacing-md) sm:grid-cols-2">
    <StatTile
      label="Blocked threats"
      :value="null"
    />
    <StatTile
      label="Data transferred"
      :value="null"
      unit="GB"
      :trend="emptyTrend"
    />
  </div>
</template>
