<script setup>
  import Progress from '@aziontech/ui/progress'
</script>

<template>
  <Progress
    :value="85"
    severity="warning"
    aria-label="Monthly request quota"
  />
</template>
