<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import { ref } from 'vue'

  const definition = [
    { key: 'key', label: 'Key', placeholder: 'MY_VARIABLE' },
    { key: 'value', label: 'Value', placeholder: 'my-value' }
  ]

  const draft = ref([])
</script>

<template>
  <AttributeEditor
    v-model:items="draft"
    :definition="definition"
    empty-title="No environment variables yet."
    add-button-label="Add variable"
    aria-label="New variables"
  />
</template>
