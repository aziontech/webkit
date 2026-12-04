<script setup>
  import SplitButton from '@aziontech/ui/split-button'
  import { useId } from 'vue'

  const reason = 'Publish is available after the first build succeeds.'
  const reasonId = useId()
  const items = [
    { label: 'Publish to staging', value: 'staging', icon: 'az az-upload' },
    { label: 'Schedule', value: 'schedule', icon: 'az az-calendar' }
  ]
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
    <SplitButton
      label="Publish"
      :items="items"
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
