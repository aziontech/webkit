<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import EmptyState from '@aziontech/ui/empty-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage,
    toResourceError
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { DRAWER_COPY, type DrawerCopy } from '../lib/drawer-copy'

  export interface FunctionInstanceLoadStateProps {
    /** The instance name, read in the busy region and the failure. */
    name: string
    /** Why the instance could not load: no access on 401 or 403, gone on 404 or 410, otherwise a danger alert with Try again. */
    error?: ResourceErrorInput
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DrawerCopy>
  }

  const props = withDefaults(defineProps<FunctionInstanceLoadStateProps>(), {
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))
  const failed = computed(() => !!toResourceError(props.error))
  const kind = computed(() => resourceErrorKind(props.error))
  const blocked = computed(() =>
    kind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.instanceNoAccess(props.name),
          description: copy.value.instanceNoAccessDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.instanceNotFound(props.name),
          description: copy.value.instanceNotFoundDescription
        }
  )
</script>

<template>
  <Alert
    v-if="failed && kind === 'generic'"
    severity="danger"
    :title="copy.instanceLoadFailed(name)"
    :label="resourceErrorMessage(error) || copy.instanceNotLoaded"
    :action-label="copy.retry"
    data-testid="function-instance-drawer__load-error"
    @action="(event: MouseEvent) => emit('retry', event)"
  />
  <EmptyState
    v-else-if="failed"
    size="small"
    bordered
    :heading-level="3"
    :icon="blocked.icon"
    :title="blocked.title"
    :description="blocked.description"
    :data-type="kind"
    data-testid="function-instance-drawer__blocked"
  />
  <div
    v-else
    class="flex min-w-0 flex-col gap-(--layout-section-gap)"
    role="status"
    aria-busy="true"
    :aria-label="copy.instanceLoading(name)"
    data-testid="function-instance-drawer__loading"
  >
    <div
      v-for="group in 2"
      :key="group"
      class="flex min-w-0 flex-col gap-(--spacing-sm)"
    >
      <Skeleton
        width="var(--size-24)"
        height="var(--size-4)"
      />
      <div
        v-for="field in 2"
        :key="field"
        class="flex min-w-0 flex-col gap-(--spacing-xs)"
      >
        <Skeleton
          width="var(--size-20)"
          height="var(--size-3)"
        />
        <Skeleton
          height="var(--size-10)"
          class="w-full"
        />
      </div>
    </div>
  </div>
</template>
