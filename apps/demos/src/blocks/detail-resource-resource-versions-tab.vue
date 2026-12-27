<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import type { ResourceVersionRow } from './detail-resource.resource-types'
  import ResourceVersionsTable, { type ResourceVersionState } from './detail-resource-resource-versions-table.vue'

  export interface ResourceVersionsTabProps {
    /** The versions, newest first; left out or empty, the table says there are none yet. */
    versions?: ResourceVersionRow[]
    /** The status of each state key; left out, Deployed, Ready and Archived. */
    states?: Record<string, ResourceVersionState>
    /** The list is reloading: the table shows its loading rows. The parent sets it while a refresh runs. */
    loading?: boolean
    /** Name of the Download CSV file. */
    exportName?: string
    /** The link of a version's page, for its name and Open configuration; left out, both emit `open` when `openable`, otherwise the name is text and the menu holds Deploy alone. */
    versionHref?: (version: ResourceVersionRow) => string
    /** With no `versionHref`, the name and Open configuration emit `open`. */
    openable?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceVersionsTabProps>(), {
    versions: () => [],
    states: undefined,
    loading: false,
    exportName: 'versions.csv',
    versionHref: undefined,
    openable: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** New version was pressed. */
    'add-version': [event: MouseEvent]
    /** Refresh was pressed; the parent reloads the versions and sets loading. */
    refresh: [event: MouseEvent]
    /** The name or Open configuration was activated, with `openable` and no `versionHref`. */
    open: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
    /** Deploy was picked on a row a version can be deployed from. */
    deploy: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col">
    <div class="flex min-h-full flex-1 flex-col">
      <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
        <PageHeader
          :title="copy.versions"
          :description="copy.versionsDescription"
          size="small"
          :heading-level="2"
        >
          <template #actions>
            <Button
              :label="copy.newVersion"
              icon="az az-plus"
              variant="outline"
              size="medium"
              @click="(event: MouseEvent) => emit('add-version', event)"
            />
          </template>
        </PageHeader>

        <ResourceVersionsTable
          :versions="versions"
          :states="states"
          :loading="loading"
          :export-name="exportName"
          :version-href="versionHref"
          :openable="openable"
          :labels="labels"
          @refresh="(event) => emit('refresh', event)"
          @open="(event, version) => emit('open', event, version)"
          @deploy="(event, version) => emit('deploy', event, version)"
        />
      </div>
    </div>
  </section>
</template>
