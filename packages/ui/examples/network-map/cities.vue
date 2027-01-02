<script setup>
  import NetworkMap from '@aziontech/ui/network-map'

  const cities = [
    { name: 'Lisbon', longitude: -9.14, latitude: 38.72 },
    { name: 'Fortaleza', longitude: -38.54, latitude: -3.72 },
    { name: 'São Paulo', longitude: -46.63, latitude: -23.55 },
    { name: 'Miami', longitude: -80.19, latitude: 25.76 },
    { name: 'Lagos', longitude: 3.38, latitude: 6.52, tier: 'city' },
    { name: 'Cape Town', longitude: 18.42, latitude: -33.92, tier: 'city' }
  ]
</script>

<template>
  <div class="relative h-96 w-full overflow-hidden bg-(--bg-canvas)">
    <NetworkMap
      projection="globe"
      region="atlantic"
      :cities="cities"
      replace-cities
      labels="all"
      :opacity="0.5"
      :scale="0.9"
      traffic
    />
  </div>
</template>
