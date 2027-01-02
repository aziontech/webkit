<script setup lang="ts">
  import EditFunction from '../edit-function.vue'
</script>

<template>
  <EditFunction :error="{ status: 404, detail: 'Function not found.' }" />
</template>
