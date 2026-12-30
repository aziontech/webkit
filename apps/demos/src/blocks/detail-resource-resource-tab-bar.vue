<script setup lang="ts">
  import type { DropdownMenuItemData, DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'

  withDefaults(
    defineProps<{
      /** The resource name, the page's visually hidden h1 above the tabs. */
      heading: string
      /** The tabs, in order. */
      tabs: { value: string; label: string }[]
      /** The tab that holds unsaved changes; empty when none does. */
      dirtyTab?: string
      /** The actions of the resource, the … menu at the end of the tabs line; empty draws no menu. */
      menu?: DropdownMenuItemData[]
      /** The accessible name and tooltip of the … menu. */
      menuLabel?: string
    }>(),
    { dirtyTab: '', menu: () => [], menuLabel: '' }
  )

  const emit = defineEmits<{
    /** An item of the … menu was picked. */
    'menu-select': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const model = defineModel<string>({ required: true })

  defineSlots<{ actions?(): unknown }>()
</script>

<template>
  <h1 class="sr-only">{{ heading }}</h1>
  <div class="sticky top-0 z-10 bg-(--bg-canvas)">
    <PageTabs
      v-model="model"
      :menu="menu"
      :menu-label="menuLabel"
      @menu-select="(event, value) => emit('menu-select', event, value)"
    >
      <Tabs.Trigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :label="tab.label"
        :dirty="Boolean(dirtyTab) && tab.value === dirtyTab"
      />
      <template
        v-if="$slots.actions"
        #actions
      >
        <slot name="actions" />
      </template>
    </PageTabs>
  </div>
</template>
