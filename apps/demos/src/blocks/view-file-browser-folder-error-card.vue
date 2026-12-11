<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'

  defineProps<{
    error: string
  }>()

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()
</script>

<template>
  <Card>
    <template #default>
      <Alert
        severity="danger"
        :label="error"
        action-label="Retry"
        @action="(event) => emit('retry', event)"
      />
    </template>
  </Card>
</template>
