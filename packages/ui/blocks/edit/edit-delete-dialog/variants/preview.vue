<script setup lang="ts">
  import EditDeleteDialog from '../edit-delete-dialog.vue'
  import { sampleResourceName } from '../sample'
</script>

<template>
  <EditDeleteDialog :name="sampleResourceName" />
</template>
