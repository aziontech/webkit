<script setup>
  import NetworkMap from '@aziontech/ui/network-map'

  const regions = [
    { region: 'world', scale: 0.85, offsetX: 0, offsetY: 0 },
    { region: 'atlantic', scale: 1.66, offsetX: 0.226, offsetY: 0.03 },
    { region: 'americas', scale: 0.92, offsetX: 0.291, offsetY: 0 },
    { region: 'north-america', scale: 1.56, offsetX: 0.303, offsetY: 0.215 },
    { region: 'south-america', scale: 1.81, offsetX: 0.228, offsetY: -0.253 },
    { region: 'europe', scale: 2.59, offsetX: -0.061, offsetY: 0.306 },
    { region: 'africa', scale: 1.81, offsetX: -0.049, offsetY: -0.104 }
  ]
</script>

<template>
  <div class="grid grid-cols-1 gap-(--spacing-md) sm:grid-cols-2 lg:grid-cols-3">
    <div
      v-for="tile in regions"
      :key="tile.region"
      class="flex flex-col gap-(--spacing-xs)"
    >
      <span class="text-label-sm text-(--text-muted)">{{ tile.region }}</span>
      <div class="relative h-64 w-full overflow-hidden bg-(--bg-canvas)">
        <NetworkMap
          :region="tile.region"
          :scale="tile.scale"
          :offset-x="tile.offsetX"
          :offset-y="tile.offsetY"
        />
      </div>
    </div>
  </div>
</template>
