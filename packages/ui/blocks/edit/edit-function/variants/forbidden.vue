<script setup lang="ts">
  import EditFunction from '../edit-function.vue'
</script>

<template>
  <EditFunction :error="{ status: 403, detail: 'You do not have access to this function.' }" />
</template>
