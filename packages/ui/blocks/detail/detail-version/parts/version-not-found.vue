<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import type { VersionDetailResource } from '../detail-version.vue'
  import { defaultTrail } from '../detail-version-states'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface VersionNotFoundProps {
    /** The version id the link asked for. */
    versionId: string
    /** The resource the version was looked up in. */
    resource: VersionDetailResource
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionNotFoundProps>(), { labels: () => ({}) })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
</script>

<template>
  <div
    data-block="detail/detail-version"
    class="layout-boundary flex min-h-0 flex-1 flex-col"
  >
    <ConsoleLayout.Breadcrumb
      :items="[...defaultTrail(resource, copy), { label: versionId || copy.notFoundTitle }]"
    />
    <div
      class="layout-column-focused flex min-h-0 flex-1 flex-col justify-center py-(--layout-section-gap)"
    >
      <h1 class="sr-only">{{ copy.notFoundTitle }}</h1>
      <EmptyState
        icon="az az-history"
        :title="copy.notFoundTitle"
        :description="
          resource.name && versionId
            ? copy.notFoundDescription(resource.name, versionId)
            : copy.notFoundSubjectDescription
        "
        bordered
      >
        <template #actions>
          <Button
            v-if="resource.name"
            :label="copy.viewVersions"
            variant="outline"
            size="medium"
            :href="`${resource.href}/versions`"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
