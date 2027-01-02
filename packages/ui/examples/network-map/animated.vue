<script setup>
  import NetworkMap from '@aziontech/ui/network-map'
</script>

<template>
  <div class="relative h-96 w-full overflow-hidden bg-(--bg-canvas)">
    <NetworkMap
      projection="globe"
      region="world"
      density="medium"
      :opacity="0.5"
      :scale="0.9"
      animated
    />
  </div>
</template>
