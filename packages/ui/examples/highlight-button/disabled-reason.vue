<script setup>
  import HighlightButton from '@aziontech/ui/highlight-button'
  import { useId } from 'vue'

  const reason = 'Generating is available after you connect a model provider.'
  const reasonId = useId()
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
    <HighlightButton
      label="Generate"
      icon="az az-sparkles"
      disabled
      :disabled-reason="reason"
      :aria-describedby="reasonId"
    />
    <p
      :id="reasonId"
      class="text-body-sm text-(--text-muted)"
    >
      {{ reason }}
    </p>
  </div>
</template>
