<script setup>
  import ButtonGroup from '@aziontech/ui/button-group'
  import { ref } from 'vue'

  const last = ref('')

  const items = [
    { id: 'copy', label: 'Copy code', icon: 'az az-copy' },
    { id: 'format', label: 'Format document', icon: 'az az-align-left' },
    { id: 'reload', label: 'Reload preview', icon: 'az az-refresh' },
    {
      id: 'download',
      type: 'menu',
      label: 'Download',
      icon: 'az az-download',
      options: [
        { id: 'download-js', label: 'Download as .js' },
        { id: 'download-zip', label: 'Download as .zip' }
      ]
    }
  ]
</script>

<template>
  <div class="flex flex-col items-start gap-(--spacing-sm)">
    <ButtonGroup
      :items="items"
      variant="contained"
      size="medium"
      aria-label="Editor actions"
      @click="(_event, id) => (last = id)"
    />
    <p
      class="m-0 text-body-sm text-(--text-muted)"
      aria-live="polite"
    >
      Last action: {{ last || 'none' }}
    </p>
  </div>
</template>
