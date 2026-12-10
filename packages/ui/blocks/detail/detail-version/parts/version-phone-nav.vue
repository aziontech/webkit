<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import type {
    VersionDetailEnvironment,
    VersionDetailResource,
    VersionDetailVersion
  } from '../detail-version.vue'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import EnvironmentSwitcher from './environment-switcher.vue'
  import VersionSwitcher from './version-switcher.vue'

  export interface VersionPhoneNavProps {
    /** The resource the versions belong to. */
    resource: VersionDetailResource
    /** Every version, newest first. */
    versions: VersionDetailVersion[]
    /** Every environment of the resource. */
    environments: VersionDetailEnvironment[]
    /** The environment the page is on. */
    environmentName: string
    /** Id of the version the page is on. */
    viewedId: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionPhoneNavProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    'pick-environment': [value: unknown]
    'pick-version': [value: unknown]
    'add-environment': [event: MouseEvent | KeyboardEvent]
    'add-version': [event: MouseEvent | KeyboardEvent]
  }>()

  const environmentQuery = defineModel<string>('environmentQuery', { required: true })
  const query = defineModel<string>('query', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
</script>

<template>
  <nav
    :aria-label="copy.breadcrumbLabel"
    class="flex min-w-0 items-center gap-(--spacing-xs) border-b border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-xs) md:hidden"
  >
    <Tooltip :content="copy.backToVersions(resource.name)">
      <IconButton
        icon="az az-arrow-left"
        variant="ghost"
        size="medium"
        :href="`${resource.href}?tab=versions`"
        :aria-label="copy.backToVersions(resource.name)"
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
        :labels="labels"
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
        :labels="labels"
        @pick="(value) => emit('pick-version', value)"
        @add="(event) => emit('add-version', event)"
      />
    </div>
  </nav>
</template>
