<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  export interface VersionExternalTabProps {
    /** The tab label. */
    label: string
    /** Link of the tab's own page. */
    href: string
  }

  defineProps<VersionExternalTabProps>()
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <div class="layout-section-start">
      <EmptyState
        size="medium"
        icon="az az-external-link"
        :title="label"
        :description="`${label} opens on its own page.`"
      >
        <template #actions>
          <Button
            :label="`Open ${label}`"
            variant="outline"
            size="small"
            :href="href"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
