<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import { ref } from 'vue'

  const definition = [
    { key: 'key', label: 'Key', placeholder: 'MY_VARIABLE' },
    { key: 'value', label: 'Value', placeholder: 'my-value' }
  ]

  const small = ref([{ key: 'LOG_LEVEL', value: 'info' }])
  const medium = ref([{ key: 'CACHE_TTL', value: '300' }])
  const large = ref([{ key: 'API_BASE_URL', value: 'https://api.example.com' }])
</script>

<template>
  <div class="flex flex-col gap-(--spacing-lg)">
    <AttributeEditor
      v-model:items="small"
      :definition="definition"
      size="small"
      add-button-label="Add variable"
      remove-button-label="Remove variable"
      aria-label="Small variables"
    />
    <AttributeEditor
      v-model:items="medium"
      :definition="definition"
      size="medium"
      add-button-label="Add variable"
      remove-button-label="Remove variable"
      aria-label="Medium variables"
    />
    <AttributeEditor
      v-model:items="large"
      :definition="definition"
      size="large"
      add-button-label="Add variable"
      remove-button-label="Remove variable"
      aria-label="Large variables"
    />
  </div>
</template>
