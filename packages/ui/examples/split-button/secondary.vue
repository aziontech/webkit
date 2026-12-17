<script setup>
  import SplitButton from '@aziontech/ui/split-button'

  const items = [
    { label: 'Preview on mobile', value: 'mobile', icon: 'az az-mobile' },
    { label: 'Preview on desktop', value: 'desktop', icon: 'az az-desktop' }
  ]
</script>

<template>
  <SplitButton
    variant="secondary"
    label="Preview"
    icon="az az-eye"
    :items="items"
  />
</template>
