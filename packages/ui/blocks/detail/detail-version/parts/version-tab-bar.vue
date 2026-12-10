<script setup lang="ts">
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { VersionDetailTab, VersionDetailVersion } from '../detail-version.vue'
  import { creatingTag, tagFor, versionTabs } from '../detail-version-states'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface VersionTabBarProps {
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
  const tabs = computed(() => versionTabs(copy.value))
  const isDraft = computed(() => props.viewed.state === 'draft')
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
      <Tag
        :label="tag.label"
        :variant="tag.variant"
        :severity="tag.severity"
        :icon="tag.icon"
        size="medium"
      />
      <DropdownMenu
        side="bottom"
        align="end"
        @select="(event, value) => emit('select', event, value)"
      >
        <DropdownMenu.Trigger>
          <IconButton
            icon="az az-ellipsis"
            variant="ghost"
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
