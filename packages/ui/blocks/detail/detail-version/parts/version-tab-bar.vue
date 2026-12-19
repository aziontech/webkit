<script setup lang="ts">
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PageTabs from '@aziontech/ui/page-tabs'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tabs from '@aziontech/ui/tabs'
  import { computed } from 'vue'

  import type {
    VersionDetailTab,
    VersionDetailTabItem,
    VersionDetailVersion
  } from '../detail-version.vue'
  import { creatingTag, tagFor } from '../detail-version-states'
  import { isEditableState } from '../lib/version-actions'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface VersionTabBarProps {
    /** The tabs, in order. */
    tabs: VersionDetailTabItem[]
    /** The version the page is on. */
    viewed: VersionDetailVersion
    /** Whether Version history is open. */
    historyExpanded: boolean
    /** A new version is being copied from the viewed one. */
    creating?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionTabBarProps>(), {
    creating: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const activeTab = defineModel<VersionDetailTab>('tab', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const isDraft = computed(() => isEditableState(props.viewed.state))
  const tag = computed(() =>
    props.creating ? creatingTag(copy.value) : tagFor(props.viewed, copy.value)
  )
</script>

<template>
  <PageTabs v-model="activeTab">
    <Tabs.Trigger
      v-for="tab in tabs"
      :key="tab.value"
      :value="tab.value"
      :label="tab.label"
    />
    <template #actions>
      <span
        v-if="!isDraft && !creating && viewed.createdOn"
        class="hidden text-body-sm text-(--text-muted) md:inline"
      >
        {{ copy.createdOn(viewed.createdOn) }}
      </span>
      <StatusIndicator
        :label="tag.label"
        :severity="tag.severity"
        :loading="tag.loading"
      />
      <DropdownMenu
        side="bottom"
        align="end"
        @select="(event, value) => emit('select', event, value)"
      >
        <DropdownMenu.Trigger>
          <IconButton
            icon="az az-ellipsis"
            variant="outline"
            size="small"
            :aria-label="copy.versionActions"
          />
        </DropdownMenu.Trigger>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            v-if="isDraft"
            value="edit"
            :label="copy.editVersionInfo"
          >
            <template #leading>
              <i
                class="az az-pencil"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            value="history"
            :label="historyExpanded ? copy.hideHistory : copy.showHistory"
          >
            <template #leading>
              <i
                class="az az-history"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu>
    </template>
  </PageTabs>
</template>
