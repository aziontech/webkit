<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  export interface ExternalTabPanelProps {
    /** The tab's label, which names the page it opens. */
    tabLabel: string
    /** Where that page lives. */
    href: string
  }

  defineProps<ExternalTabPanelProps>()
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <div class="layout-section-start">
      <EmptyState
        size="medium"
        icon="az az-external-link"
        :title="tabLabel"
        :description="`${tabLabel} opens on its own page.`"
      >
        <template #actions>
          <Button
            :label="`Open ${tabLabel}`"
            variant="outline"
            size="small"
            :href="href"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
