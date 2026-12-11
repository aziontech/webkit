<script setup>
  import StatTile from '@aziontech/ui/stat-tile'

  const trend = [310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]
</script>

<template>
  <div class="grid w-full gap-(--spacing-md) sm:grid-cols-2">
    <StatTile
      label="Blocked threats"
      error="The metrics service timed out."
    />
    <StatTile
      label="Data transferred"
      unit="GB"
      :trend="trend"
      error="The metrics service timed out."
    />
  </div>
</template>
