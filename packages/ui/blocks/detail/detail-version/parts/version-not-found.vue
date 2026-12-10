<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import EmptyState from '@aziontech/ui/empty-state'

  import type { VersionDetailResource } from '../detail-version.vue'

  export interface VersionNotFoundProps {
    /** The version id the link asked for. */
    versionId: string
    /** The resource the version was looked up in. */
    resource: VersionDetailResource
  }

  defineProps<VersionNotFoundProps>()
</script>

<template>
  <div
    data-block="detail/detail-version"
    class="layout-boundary flex min-h-0 flex-1 flex-col"
  >
    <ConsoleLayout.Breadcrumb
      :items="[
        { label: 'Resources', href: '/resources' },
        { label: resource.name, href: resource.href },
        { label: versionId }
      ]"
    />
    <div
      class="layout-column-focused flex min-h-0 flex-1 flex-col justify-center py-(--layout-section-gap)"
    >
      <h1 class="sr-only">Version not found</h1>
      <EmptyState
        icon="az az-history"
        title="Version not found"
        :description="`${resource.name} has no version ${versionId}. It may have been deleted, or the link may be out of date.`"
        bordered
      >
        <template #actions>
          <Button
            label="View versions"
            variant="outline"
            size="medium"
            :href="`${resource.href}?tab=versions`"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
