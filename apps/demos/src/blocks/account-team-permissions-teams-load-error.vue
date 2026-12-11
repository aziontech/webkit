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

  const props = defineProps<{
    /** Why the load failed, as a message or a `ResourceError`. */
    error: ResourceErrorInput
  }>()

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view teams",
          description: 'Ask an account owner for access to team permissions.'
        }
      : {
          icon: 'az az-search',
          title: 'Account not found',
          description: 'This account no longer exists or you followed an old link.'
        }
  )
</script>

<template>
  <Alert
    v-if="errorKind === 'generic'"
    severity="danger"
  >
    {{ errorMessage }}
    <template #actions>
      <Button
        label="Retry"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('retry', event)"
      />
    </template>
  </Alert>
  <Card
    v-else
    :padded="false"
    data-testid="account-team-permissions__blocked"
    :data-type="errorKind"
  >
    <EmptyState
      size="medium"
      :icon="errorState.icon"
      :title="errorState.title"
      :description="errorState.description"
    />
  </Card>
</template>
