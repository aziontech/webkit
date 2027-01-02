<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { SSO_SETTINGS_COPY, type SsoSettingsCopy } from './account-sso-settings.sso-settings-copy'

  export interface SsoPageStateProps {
    /** Whether the plan includes SSO. */
    available: boolean
    /** The first load is in flight. */
    loading: boolean
    /** Why the settings did not load. */
    error: ResourceErrorInput
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SsoSettingsCopy>
  }

  const props = withDefaults(defineProps<SsoPageStateProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    'set-up': [event: MouseEvent]
    'request-access': [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<SsoSettingsCopy>(() => ({ ...SSO_SETTINGS_COPY, ...props.labels }))
  const errorKind = computed(() => (props.error ? resourceErrorKind(props.error) : ''))

  const state = computed(() => {
    const text = copy.value
    if (errorKind.value === 'permission')
      return {
        id: 'permission',
        icon: 'az az-lock',
        title: text.permissionTitle,
        description: text.permissionDescription
      }
    if (errorKind.value)
      return {
        id: 'not-found',
        icon: 'az az-search',
        title: text.notFoundTitle,
        description: text.notFoundDescription
      }
    if (!props.available)
      return {
        id: 'unavailable',
        icon: 'az az-key',
        title: text.unavailableTitle,
        description: text.unavailableDescription
      }
    return {
      id: 'empty',
      icon: 'az az-key',
      title: text.emptyTitle,
      description: text.emptyDescription
    }
  })
</script>

<template>
  <div
    v-if="loading"
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)"
    role="status"
    aria-busy="true"
    :aria-label="copy.loading"
  >
    <Card
      v-for="group in 3"
      :key="group"
    >
      <template #default>
        <div class="flex flex-col gap-(--spacing-md)">
          <Skeleton
            v-for="row in 2"
            :key="row"
            height="2.5rem"
          />
        </div>
      </template>
    </Card>
  </div>
  <div
    v-else-if="errorKind === 'generic'"
    class="layout-section-start"
  >
    <Alert severity="danger">
      {{ resourceErrorMessage(error) }}
      <template #actions>
        <Button
          :label="copy.retry"
          variant="secondary"
          size="small"
          @click="(event: MouseEvent) => emit('retry', event)"
        />
      </template>
    </Alert>
  </div>
  <div
    v-else
    class="layout-section-start flex flex-1 flex-col"
  >
    <Card
      :padded="false"
      class="flex-1"
      data-testid="account-sso-settings__state"
      :data-type="state.id"
    >
      <EmptyState
        class="flex-1"
        size="medium"
        :icon="state.icon"
        :title="state.title"
        :description="state.description"
      >
        <template
          v-if="state.id === 'empty' || state.id === 'unavailable'"
          #actions
        >
          <Button
            key="button-1"
            v-if="state.id === 'empty'"
            :label="copy.setUp"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('set-up', event)"
          />
          <Button
            key="button-2"
            v-else
            :label="copy.requestAccess"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('request-access', event)"
          />
        </template>
      </EmptyState>
    </Card>
  </div>
</template>
