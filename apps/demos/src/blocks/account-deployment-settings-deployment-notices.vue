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

  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from './account-deployment-settings.deployment-settings-copy'

  export interface DeploymentNoticesProps {
    /** Why the page data could not load; empty when it loaded. */
    loadError: ResourceErrorInput
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentNoticesProps>(), { labels: () => ({}) })
  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))
  const loadErrorKind = computed(() => resourceErrorKind(props.loadError))
  const loadErrorMessage = computed(() => resourceErrorMessage(props.loadError))
  const loadErrorState = computed(() =>
    loadErrorKind.value === 'permission'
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
    :label="copy.infoAlert"
    @close="infoOpen = false"
  />
  <Alert
    v-if="loadError && loadErrorKind === 'generic'"
    key="load-error"
    severity="danger"
    :title="copy.loadFailed"
    :label="loadErrorMessage"
  >
    <template #actions>
      <Button
        :label="copy.retry"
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
