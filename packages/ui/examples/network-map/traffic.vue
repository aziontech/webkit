<script setup>
  import NetworkMap from '@aziontech/ui/network-map'
</script>

<template>
  <div class="relative h-96 w-full overflow-hidden bg-(--bg-canvas)">
    <NetworkMap
      projection="globe"
      region="atlantic"
      density="high"
      :opacity="0.5"
      :scale="0.9"
      animated
      traffic
    />
  </div>
</template>
