<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import EmptyState from '@aziontech/ui/empty-state'

  export interface ResourceNotFoundProps {
    /** The resource name the link asked for. */
    name: string
  }

  defineProps<ResourceNotFoundProps>()
</script>

<template>
  <div
    data-block="detail/detail-resource"
    class="layout-boundary flex min-h-0 flex-1 flex-col"
  >
    <ConsoleLayout.Breadcrumb
      :items="[{ label: 'Resources', href: '/resources' }, { label: name }]"
    />
    <div
      class="layout-column-focused flex min-h-0 flex-1 flex-col justify-center py-(--layout-section-gap)"
    >
      <h1 class="sr-only">Resource not found</h1>
      <EmptyState
        icon="az az-globe"
        title="Resource not found"
        :description="`There is no resource named ${name}. It may have been deleted, or the link may be out of date.`"
        bordered
      >
        <template #actions>
          <Button
            label="View resources"
            variant="outline"
            size="medium"
            href="/resources"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
