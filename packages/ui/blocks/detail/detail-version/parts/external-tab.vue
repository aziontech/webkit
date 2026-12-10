<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface ExternalTabProps {
    /** The tab name. */
    label: string
    /** Link that opens the tab, a `?tab=` query on the same page. */
    href: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<ExternalTabProps>(), { labels: () => ({}) })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
</script>

<template>
  <section>
    <div class="layout-column layout-boundary flex min-w-0 flex-col">
      <div class="layout-section-start">
        <EmptyState
          size="medium"
          icon="az az-external-link"
          :title="label"
          :description="copy.externalTabDescription(label)"
        >
          <template #actions>
            <Button
              :label="copy.openExternalTab(label)"
              variant="outline"
              size="small"
              :href="href"
            />
          </template>
        </EmptyState>
      </div>
    </div>
  </section>
</template>
