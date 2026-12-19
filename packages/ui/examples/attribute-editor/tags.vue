<script setup>
  import TagEditor from '@aziontech/ui/tag-editor'
  import { ref } from 'vue'

  const tags = ref([
    { key: 'team', value: 'payments', existing: true },
    { key: 'environment', value: 'production', existing: true }
  ])

  const keySuggestions = ['team', 'environment', 'owner', 'project']
  const valueSuggestions = { environment: ['production', 'staging', 'preview'] }
</script>

<template>
  <TagEditor
    v-model:tags="tags"
    :key-suggestions="keySuggestions"
    :value-suggestions="valueSuggestions"
    aria-label="Resource tags"
  />
</template>
