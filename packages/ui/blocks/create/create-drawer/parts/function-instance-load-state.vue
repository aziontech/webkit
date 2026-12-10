<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Skeleton from '@aziontech/ui/skeleton'

  export interface FunctionInstanceLoadStateProps {
    /** The instance name, read in the busy region and the failure. */
    name: string
    /** Why the instance could not load; set, a danger alert with Retry replaces the skeleton. */
    error?: string
  }

  withDefaults(defineProps<FunctionInstanceLoadStateProps>(), { error: '' })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()
</script>

<template>
  <Alert
    v-if="error"
    severity="danger"
    :title="`Couldn't load ${name}`"
    :label="error"
    action-label="Retry"
    data-testid="function-instance-drawer__load-error"
    @action="(event: MouseEvent) => emit('retry', event)"
  />
  <div
    v-else
    class="flex min-w-0 flex-col gap-(--layout-section-gap)"
    role="status"
    aria-busy="true"
    :aria-label="`Loading ${name}`"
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
