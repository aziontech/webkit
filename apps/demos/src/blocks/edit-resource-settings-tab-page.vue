<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import type { SettingsLeaveDialogProps } from './edit-resource-settings-leave-dialog.vue'
  import SettingsSaveBar from './edit-resource-settings-save-bar.vue'

  export interface SettingsTabPageProps {
    /** The tabs of the resource; the settings page is one of them. */
    tabs: { value: string; label: string }[]
    /** The resource name, the page's visually hidden h1 above the tabs. */
    name: string
    /** The heading of the settings tab. */
    title: string
    /** The sentence under the heading. */
    description: string
    /** Where the Documentation button leads. */
    docsHref: string
    /** There is no record to edit: the default slot fills the page without the heading and its Documentation. */
    empty?: boolean
    /** The form holds edits. */
    dirty?: boolean
    /** The save is in flight. */
    saving?: boolean
    /** The tab that carries the unsaved-changes dot while the form holds edits. */
    dirtyTab?: string
    /** Draws the tab bar and the hidden h1; false renders the page body alone, inside the app's own tabs. */
    pageTabs?: boolean
    /** The leave guard; set, a tab change while dirty asks first and the leave dialog renders. */
    guard?: SettingsLeaveDialogProps['guard'] & { confirmLeave: () => Promise<boolean> }
    /** The actions of the resource, the … menu at the end of the tabs line; empty draws no menu. */
    menu?: DropdownMenuItemData[]
    /** The accessible name and tooltip of the … menu. */
    menuLabel?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<SettingsTabPageProps>(), {
    empty: false,
    dirty: false,
    saving: false,
    dirtyTab: '',
    pageTabs: true,
    guard: undefined,
    menu: () => [],
    menuLabel: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: Event]
    discard: [event: MouseEvent]
  }>()

  const activeTab = defineModel<string>('tab', { default: 'main-settings' })

  defineSlots<{
    /** The settings groups. */
    default(): unknown
    /** The sentence of the save bar. */
    message(): unknown
    /** Dialogs the page opens, after the save bar. */
    dialogs(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const shownTab = computed({
    get: () => activeTab.value,
    set: async (value: string) => {
      if (!value || value === activeTab.value) return
      if (props.guard && !(await props.guard.confirmLeave())) return
      activeTab.value = value
    }
  })
</script>

<template>
  <div
    data-block="edit/edit-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <h1
      v-if="pageTabs"
      class="sr-only"
    >
      {{ name }}
    </h1>
    <div
      v-if="pageTabs"
      class="sticky top-0 z-10 bg-(--bg-canvas)"
    >
      <PageTabs
        v-model="shownTab"
        :menu="menu"
        :menu-label="menuLabel"
      >
        <Tabs.Trigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
          :dirty="dirty && tab.value === dirtyTab"
        />
      </PageTabs>
    </div>

    <section class="min-h-0 flex-1">
      <div class="flex min-h-full flex-col">
        <div class="flex min-w-0 flex-1 flex-col">
          <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col pb-0">
            <PageHeader
              v-if="!empty"
              :title="title"
              :description="description"
              size="small"
              :heading-level="2"
            >
              <template #actions>
                <Button
                  :label="copy.documentation"
                  :aria-label="copy.documentationNewTab"
                  icon="az az-book"
                  variant="outline"
                  :href="docsHref"
                  target="_blank"
                  size="medium"
                />
              </template>
            </PageHeader>

            <section
              class="layout-section-start flex min-w-0 flex-1 flex-col pb-(--layout-boundary-end)"
            >
              <slot />
            </section>
          </div>

          <SettingsSaveBar
            :visible="dirty || saving"
            :guard="guard"
            :saving="saving"
            :labels="labels"
            @save="(event) => emit('save', event)"
            @discard="(event) => emit('discard', event)"
          >
            <slot name="message" />
          </SettingsSaveBar>

          <slot name="dialogs" />
        </div>
      </div>
    </section>
  </div>
</template>
