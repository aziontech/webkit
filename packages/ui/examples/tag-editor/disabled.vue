<script setup>
  import TagEditor from '@aziontech/ui/tag-editor'
  import { ref } from 'vue'

  const tags = ref([
    { key: 'team', value: 'payments', existing: true },
    { key: 'environment', value: 'production', existing: true }
  ])
</script>

<template>
  <TagEditor
    v-model:tags="tags"
    disabled
    aria-label="Resource tags"
  />
</template>
