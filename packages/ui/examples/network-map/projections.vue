<script setup>
  import NetworkMap from '@aziontech/ui/network-map'
</script>

<template>
  <div class="grid grid-cols-1 gap-(--spacing-md) md:grid-cols-2">
    <div
      v-for="projection in ['map', 'globe']"
      :key="projection"
      class="flex flex-col gap-(--spacing-xs)"
    >
      <span class="text-label-sm text-(--text-muted)">{{ projection }}</span>
      <div class="relative h-72 w-full overflow-hidden bg-(--bg-canvas)">
        <NetworkMap
          :projection="projection"
          region="latin-america"
          :opacity="0.5"
          labels="hubs"
          traffic
        />
      </div>
    </div>
  </div>
</template>
