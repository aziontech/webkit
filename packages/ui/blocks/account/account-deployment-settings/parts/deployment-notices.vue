<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { INFO_ALERT_LABEL } from '../deployment-policies'

  export interface DeploymentNoticesProps {
    /** Why the page data could not load; empty when it loaded. */
    loadError: ResourceErrorInput
  }

  const props = defineProps<DeploymentNoticesProps>()
  const loadErrorKind = computed(() => resourceErrorKind(props.loadError))
  const loadErrorMessage = computed(() => resourceErrorMessage(props.loadError))
  const loadErrorState = computed(() =>
    loadErrorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view deployment settings",
          description: 'Ask an account owner for access to the deployment defaults.'
        }
      : {
          icon: 'az az-search',
          title: 'Account not found',
          description: 'This account no longer exists or you followed an old link.'
        }
  )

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
    v-if="loadError && loadErrorKind === 'generic'"
    key="load-error"
    severity="danger"
    title="The deployment settings didn't load."
    :label="loadErrorMessage"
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
  <Card
    key="blocked"
    v-else-if="loadError"
    :padded="false"
    data-testid="account-deployment-settings__blocked"
    :data-type="loadErrorKind"
  >
    <EmptyState
      size="medium"
      :icon="loadErrorState.icon"
      :title="loadErrorState.title"
      :description="loadErrorState.description"
    />
  </Card>
</template>
