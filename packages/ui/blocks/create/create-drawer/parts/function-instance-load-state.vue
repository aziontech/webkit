<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { DRAWER_COPY, type DrawerCopy } from '../lib/drawer-copy'

  export interface FunctionInstanceLoadStateProps {
    /** The instance name, read in the busy region and the failure. */
    name: string
    /** Why the instance could not load; set, a danger alert with Retry replaces the skeleton. */
    error?: string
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
</script>

<template>
  <Alert
    v-if="error"
    severity="danger"
    :title="copy.instanceLoadFailed(name)"
    :label="error"
    :action-label="copy.retry"
    data-testid="function-instance-drawer__load-error"
    @action="(event: MouseEvent) => emit('retry', event)"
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
