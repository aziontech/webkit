<script setup>
  import TagEditor from '@aziontech/ui/tag-editor'
  import { ref } from 'vue'

  const tags = ref([
    { key: 'owner', value: 'platform-team', existing: true, markedForRemoval: true },
    { key: 'team', value: 'payments', existing: true },
    { key: 'environment', value: 'production', existing: true },
    { key: 'project', value: 'acme-store' }
  ])
</script>

<template>
  <TagEditor
    v-model:tags="tags"
    :limit="3"
    aria-label="Resource tags"
  />
</template>
