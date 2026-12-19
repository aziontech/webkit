<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'

  export interface EnvironmentNotFoundProps {
    /** The ID the address asked for. */
    environmentId?: string
    /** Replaces any string of the copy catalog, key by key. */
    labels?: Partial<EnvironmentCopy>
  }

  const props = withDefaults(defineProps<EnvironmentNotFoundProps>(), {
    environmentId: '',
    labels: () => ({})
  })

  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
</script>

<template>
  <div
    data-block="detail/detail-environment"
    class="layout-boundary layout-column flex min-h-full flex-1 flex-col items-center justify-center py-(--layout-section-gap)"
  >
    <EmptyState
      class="flex-1"
      size="medium"
      icon="az az-server"
      :heading-level="1"
      :title="copy.notFoundTitle"
      :description="copy.notFoundDescription(environmentId)"
    >
      <template #actions>
        <Button
          :label="copy.backToWorkloads"
          icon="az az-arrow-left"
          variant="outline"
          size="medium"
          href="/workloads"
        />
      </template>
    </EmptyState>
  </div>
</template>
