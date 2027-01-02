<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import { ref } from 'vue'

  const definition = [
    { key: 'key', label: 'Key', placeholder: 'MY_VARIABLE' },
    { key: 'value', label: 'Value', placeholder: 'my-value' }
  ]

  const locked = ref([{ key: 'NODE_ENV', value: 'production' }])
</script>

<template>
  <AttributeEditor
    v-model:items="locked"
    :definition="definition"
    disabled
    add-button-label="Add variable"
    aria-label="Variables managed by the platform"
  />
</template>
