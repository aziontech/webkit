<script setup lang="ts">
  import StateCreateUnavailable from '../state-create-unavailable.vue'
</script>

<template>
  <StateCreateUnavailable
    empty-title="Resources can't be created yet"
    empty-description="The API has no way to create resources yet, so neither this console nor the CLI can add one. The resources you already have stay available to view and edit."
    command=""
  />
</template>
