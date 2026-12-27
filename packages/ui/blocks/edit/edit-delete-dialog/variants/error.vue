<script setup lang="ts">
  import EditDeleteDialog from '../edit-delete-dialog.vue'
  import { sampleResourceName } from '../sample'
</script>

<template>
  <EditDeleteDialog
    default-open
    :name="sampleResourceName"
    :error="`${sampleResourceName} is still used by 2 workloads. Remove it from them and try again.`"
    :used-by="{ label: 'View workloads', href: '/workloads' }"
  />
</template>
