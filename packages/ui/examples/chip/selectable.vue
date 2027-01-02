<script setup>
  import Chip from '@aziontech/ui/chip'
  import { ref } from 'vue'

  const production = ref(true)
  const staging = ref(false)
  const preview = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-md)">
    <Chip
      v-model:selected="production"
      label="Production"
      variant="outline"
      size="medium"
      selectable
    />
    <Chip
      v-model:selected="staging"
      label="Staging"
      variant="outline"
      size="medium"
      selectable
    />
    <Chip
      v-model:selected="preview"
      label="Preview"
      variant="outline"
      size="medium"
      selectable
    />
  </div>
</template>
