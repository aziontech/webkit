<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  export interface EnvironmentNotFoundProps {
    /** The ID the address asked for. */
    environmentId?: string
  }

  withDefaults(defineProps<EnvironmentNotFoundProps>(), { environmentId: '' })
</script>

<template>
  <div
    data-block="detail/detail-environment"
    class="layout-boundary layout-column flex min-h-full flex-1 flex-col items-center justify-center py-(--layout-section-gap)"
  >
    <EmptyState
      size="medium"
      icon="az az-server"
      :heading-level="1"
      title="Environment not found"
      :description="
        environmentId
          ? `No environment has the ID ${environmentId}. It may have been deleted, or it belongs to another account.`
          : 'This environment may have been deleted, or it belongs to another account.'
      "
    >
      <template #actions>
        <Button
          label="Back to workloads"
          icon="az az-arrow-left"
          variant="outline"
          size="medium"
          href="/workloads"
        />
      </template>
    </EmptyState>
  </div>
</template>
