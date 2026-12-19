<script setup>
  import TagEditor from '@aziontech/ui/tag-editor'
  import { ref } from 'vue'

  const tags = ref([
    { key: 'team', value: 'payments', existing: true },
    { key: 'cost-center', value: 'cc-9999' }
  ])

  const errors = [undefined, { value: 'This cost center is closed. Pick an active one.' }]
</script>

<template>
  <TagEditor
    v-model:tags="tags"
    :errors="errors"
    aria-label="Resource tags"
  />
</template>
