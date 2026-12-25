<script setup>
  import TagEditor from '@aziontech/ui/tag-editor'
  import { ref } from 'vue'

  const tags = ref([])
</script>

<template>
  <TagEditor
    v-model:tags="tags"
    aria-label="Resource tags"
  />
</template>
