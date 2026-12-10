<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { computed } from 'vue'

  import type { VersionDetailResource } from '../detail-version.vue'
  import CreatingWire from './creating-wire.vue'

  export interface VersionLoadStateProps {
    /** The version id the route asked for. */
    versionId: string
    /** The resource, when the parent already has it. */
    resource?: VersionDetailResource
    /** The message the failed state shows; empty while the version loads. */
    error?: string
  }

  const props = withDefaults(defineProps<VersionLoadStateProps>(), {
    resource: undefined,
    error: ''
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const crumbs = computed(() => [
    { label: 'Resources', href: '/resources' },
    ...(props.resource ? [{ label: props.resource.name, href: props.resource.href }] : []),
    ...(props.versionId ? [{ label: props.versionId }] : [])
  ])
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <ConsoleLayout.Breadcrumb :items="crumbs" />
    <h1 class="sr-only">{{ versionId ? `Version ${versionId}` : 'Version' }}</h1>
    <div
      v-if="error"
      class="layout-column-form layout-boundary-inline flex min-w-0 flex-col py-(--layout-section-gap)"
    >
      <Alert
        severity="danger"
        :label="error"
        action-label="Retry"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
    </div>
    <CreatingWire
      v-else
      :version-name="versionId"
      label="Loading the version."
    />
  </div>
</template>
