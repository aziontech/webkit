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

  import { USERS_COPY, type UsersCopy } from './account-users.users-copy'

  export interface UsersLoadErrorProps {
    /** Why the load failed, as a message or a `ResourceError`. */
    error: ResourceErrorInput
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UsersCopy>
  }

  const props = withDefaults(defineProps<UsersLoadErrorProps>(), { labels: () => ({}) })

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const copy = computed<UsersCopy>(() => ({ ...USERS_COPY, ...props.labels }))
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle,
          description: copy.value.permissionDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle,
          description: copy.value.notFoundDescription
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
        :label="copy.retry"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('retry', event)"
      />
    </template>
  </Alert>
  <Card
    v-else
    :padded="false"
    data-testid="account-users__blocked"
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
