<script setup lang="ts">
  import { computed } from 'vue'

  import type { VersionDetailTab } from '../detail-version.vue'
  import type {
    VersionDetailItem,
    VersionDetailList,
    VersionDetailLists
  } from '../detail-version-lists'
  import type { VersionCopy } from '../version-copy'
  import CacheSettingsTab from './cache-settings-tab.vue'
  import DeviceGroupsTab from './device-groups-tab.vue'
  import FunctionsInstancesTab from './functions-instances-tab.vue'
  import SourceFiles from './source-files.vue'

  export interface VersionTabPanelProps {
    /** The open tab. */
    tab: VersionDetailTab
    /** The data and request state of each list tab. */
    lists: VersionDetailLists
    /** The version is not an editable draft, or it is building. */
    readonly: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionTabPanelProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    'item-submit': [event: Event, item: VersionDetailItem]
    'item-remove': [event: MouseEvent, item: VersionDetailItem]
    upload: [event: MouseEvent]
    refresh: [event: MouseEvent, list: VersionDetailList]
    columns: [event: MouseEvent, list: VersionDetailList]
  }>()

  const deviceGroups = computed(() => {
    const { records, loading } = props.lists.deviceGroups ?? {}
    return records?.map((group) => group.name) ?? (loading ? [] : undefined)
  })
</script>

<template>
  <SourceFiles
    v-if="tab === 'source'"
    :readonly="readonly"
    :labels="labels"
    @upload="(event) => emit('upload', event)"
    @refresh="(event) => emit('refresh', event, 'source')"
    @columns="(event) => emit('columns', event, 'source')"
  />
  <DeviceGroupsTab
    v-else-if="tab === 'device-groups'"
    v-bind="lists.deviceGroups"
    :readonly="readonly"
    :labels="labels"
    @refresh="(event) => emit('refresh', event, 'device-groups')"
    @columns="(event) => emit('columns', event, 'device-groups')"
    @submit="(event, record) => emit('item-submit', event, { list: 'device-groups', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'device-groups', record })"
  />
  <CacheSettingsTab
    v-else-if="tab === 'cache-settings'"
    v-bind="lists.cacheSettings"
    :device-groups="deviceGroups"
    :readonly="readonly"
    :labels="labels"
    @refresh="(event) => emit('refresh', event, 'cache-settings')"
    @columns="(event) => emit('columns', event, 'cache-settings')"
    @submit="(event, record) => emit('item-submit', event, { list: 'cache-settings', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'cache-settings', record })"
  />
  <FunctionsInstancesTab
    v-else-if="tab === 'functions-instances'"
    v-bind="lists.functionInstances"
    :readonly="readonly"
    :labels="labels"
    @refresh="(event) => emit('refresh', event, 'functions-instances')"
    @columns="(event) => emit('columns', event, 'functions-instances')"
    @submit="(event, record) => emit('item-submit', event, { list: 'functions-instances', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'functions-instances', record })"
  />
</template>
