<script setup>
  import Progress from '@aziontech/ui/progress'
</script>

<template>
  <Progress
    :value="30"
    severity="neutral"
    aria-label="Storage used by site-assets"
  />
</template>
