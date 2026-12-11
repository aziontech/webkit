<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { ref } from 'vue'

  import type {
    VersionDetailCrumb,
    VersionDetailEnvironment,
    VersionDetailResource,
    VersionDetailVersion
  } from './detail-version.vue'
  import EnvironmentSwitcher from './detail-version-environment-switcher.vue'
  import VersionSwitcher from './detail-version-version-switcher.vue'

  export interface VersionTrailProps {
    /** The crumbs before the switchers. */
    items: VersionDetailCrumb[]
    /** The resource, for the phone Back link to its Versions tab. */
    resource: VersionDetailResource
    /** Every version the version crumb lists. */
    versions: VersionDetailVersion[]
    /** The environments; when set, an environment crumb comes before the version. */
    environments: VersionDetailEnvironment[]
    /** Id of the viewed version. */
    viewedId: string
    /** Name of the picked environment. */
    environmentName: string
  }

  defineProps<VersionTrailProps>()

  const emit = defineEmits<{
    'pick-version': [value: unknown]
    'pick-environment': [value: unknown]
    'add-version': [event: MouseEvent | KeyboardEvent]
    'add-environment': [event: MouseEvent | KeyboardEvent]
  }>()

  const query = ref('')
  const environmentQuery = ref('')
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="items">
    <EnvironmentSwitcher
      v-if="environments.length"
      v-model:query="environmentQuery"
      variant="ghost"
      size="small"
      :environments="environments"
      :environment-name="environmentName"
      @pick="(value) => emit('pick-environment', value)"
      @add="(event) => emit('add-environment', event)"
    />
    <VersionSwitcher
      v-model:query="query"
      variant="ghost"
      size="small"
      :versions="versions"
      :environments="environments"
      :viewed-id="viewedId"
      @pick="(value) => emit('pick-version', value)"
      @add="(event) => emit('add-version', event)"
    />
  </ConsoleLayout.Breadcrumb>
  <nav
    aria-label="Breadcrumb"
    class="flex min-w-0 items-center gap-(--spacing-xs) border-b border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-xs) md:hidden"
  >
    <Tooltip :content="`Back to ${resource.name} versions`">
      <IconButton
        icon="az az-arrow-left"
        variant="ghost"
        size="medium"
        :href="`${resource.href}?tab=versions`"
        :aria-label="`Back to ${resource.name} versions`"
      />
    </Tooltip>
    <div
      v-if="environments.length"
      class="min-w-0 flex-1"
    >
      <EnvironmentSwitcher
        v-model:query="environmentQuery"
        class="w-full"
        :environments="environments"
        :environment-name="environmentName"
        @pick="(value) => emit('pick-environment', value)"
        @add="(event) => emit('add-environment', event)"
      />
    </div>
    <div class="min-w-0 flex-1">
      <VersionSwitcher
        v-model:query="query"
        class="w-full"
        :versions="versions"
        :environments="environments"
        :viewed-id="viewedId"
        @pick="(value) => emit('pick-version', value)"
        @add="(event) => emit('add-version', event)"
      />
    </div>
  </nav>
</template>
