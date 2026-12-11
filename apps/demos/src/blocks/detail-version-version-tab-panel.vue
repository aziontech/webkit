<script setup lang="ts">
  import type { VersionDetailItem, VersionDetailLists } from './detail-version.detail-version-lists'
  import type { VersionDetailTab } from './detail-version.vue'
  import CacheSettingsTab from './detail-version-cache-settings-tab.vue'
  import DeviceGroupsTab from './detail-version-device-groups-tab.vue'
  import FunctionsInstancesTab from './detail-version-functions-instances-tab.vue'
  import SourceFiles from './detail-version-source-files.vue'

  export interface VersionTabPanelProps {
    /** The open tab. */
    tab: VersionDetailTab
    /** The data and request state of each list tab. */
    lists: VersionDetailLists
    /** The version is not an editable draft, or it is building. */
    readonly: boolean
  }

  defineProps<VersionTabPanelProps>()

  const emit = defineEmits<{
    'item-submit': [event: Event, item: VersionDetailItem]
    'item-remove': [event: MouseEvent, item: VersionDetailItem]
  }>()
</script>

<template>
  <SourceFiles v-if="tab === 'source'" />
  <DeviceGroupsTab
    v-else-if="tab === 'device-groups'"
    v-bind="lists.deviceGroups"
    :readonly="readonly"
    @submit="(event, record) => emit('item-submit', event, { list: 'device-groups', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'device-groups', record })"
  />
  <CacheSettingsTab
    v-else-if="tab === 'cache-settings'"
    v-bind="lists.cacheSettings"
    :readonly="readonly"
    @submit="(event, record) => emit('item-submit', event, { list: 'cache-settings', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'cache-settings', record })"
  />
  <FunctionsInstancesTab
    v-else-if="tab === 'functions-instances'"
    v-bind="lists.functionInstances"
    :readonly="readonly"
    @submit="(event, record) => emit('item-submit', event, { list: 'functions-instances', record })"
    @remove="(event, record) => emit('item-remove', event, { list: 'functions-instances', record })"
  />
</template>
