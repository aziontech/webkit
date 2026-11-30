<script setup>
  import SeverityTag from '@aziontech/ui/severity-tag'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-md)">
    <SeverityTag severity="critical" />
    <SeverityTag severity="high" />
    <SeverityTag severity="medium" />
    <SeverityTag severity="low" />
    <SeverityTag severity="info" />
  </div>
</template>
