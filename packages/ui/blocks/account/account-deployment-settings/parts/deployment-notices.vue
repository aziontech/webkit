<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'

  import { INFO_ALERT_LABEL } from '../deployment-policies'

  export interface DeploymentNoticesProps {
    /** Why the page data could not load; empty when it loaded. */
    loadError: string
  }

  defineProps<DeploymentNoticesProps>()

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const infoOpen = defineModel<boolean>('infoOpen', { required: true })
</script>

<template>
  <Alert
    v-if="infoOpen"
    key="info"
    severity="info"
    size="small"
    closable
    :label="INFO_ALERT_LABEL"
    @close="infoOpen = false"
  />
  <Alert
    v-if="loadError"
    key="load-error"
    severity="danger"
    title="The deployment settings didn't load."
    :label="loadError"
  >
    <template #actions>
      <Button
        label="Retry"
        variant="secondary"
        size="medium"
        icon="az az-refresh"
        @click="(event: MouseEvent) => emit('retry', event)"
      />
    </template>
  </Alert>
</template>
