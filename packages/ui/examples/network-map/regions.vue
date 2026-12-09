<script setup>
  import NetworkMap from '@aziontech/ui/network-map'

  const regions = [
    'world',
    'atlantic',
    'americas',
    'north-america',
    'latin-america',
    'south-america',
    'brazil',
    'europe',
    'africa',
    'middle-east',
    'asia',
    'oceania'
  ]
</script>

<template>
  <div class="grid grid-cols-1 gap-(--spacing-md) sm:grid-cols-2 lg:grid-cols-3">
    <div
      v-for="region in regions"
      :key="region"
      class="flex flex-col gap-(--spacing-xs)"
    >
      <span class="text-label-sm text-(--text-muted)">{{ region }}</span>
      <div class="relative h-56 w-full overflow-hidden bg-(--bg-canvas)">
        <NetworkMap
          projection="globe"
          :region="region"
          :scale="0.9"
          :opacity="0.5"
        />
      </div>
    </div>
  </div>
</template>
