<script setup lang="ts">
  import EditDeleteDialog from '../edit-delete-dialog.vue'
  import { sampleResourceName } from '../sample'
</script>

<template>
  <EditDeleteDialog
    default-open
    :name="sampleResourceName"
    :error="`${sampleResourceName} was not deleted. Check your connection and try again.`"
  />
</template>
