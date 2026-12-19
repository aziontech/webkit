<script setup>
  import NetworkMap from '@aziontech/ui/network-map'
</script>

<template>
  <div class="relative h-72 w-full overflow-hidden bg-(--bg-canvas)">
    <NetworkMap
      projection="globe"
      region="latin-america"
      :opacity="0.5"
      labels="hubs"
      traffic
    />
  </div>
</template>
