<script setup>
  import Progress from '@aziontech/ui/progress'
</script>

<template>
  <Progress
    :value="80"
    severity="success"
    aria-label="Quarterly uptime goal"
  />
</template>
