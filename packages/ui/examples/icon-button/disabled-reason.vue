<script setup>
  import IconButton from '@aziontech/ui/icon-button'
  import { useId } from 'vue'

  const reason = 'Only an account owner can delete an application.'
  const reasonId = useId()
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
    <IconButton
      icon="az az-trash"
      aria-label="Delete application"
      variant="outline"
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
