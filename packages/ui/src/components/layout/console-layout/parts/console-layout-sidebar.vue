<script setup lang="ts">
  import { ref, watch } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Brand from '../../../content/brand/brand.vue'
  import type { DropdownMenuItemValue } from '../../../navigation/dropdown-menu/injection-key'
  import type {
    SidebarMenuGroupNode,
    SidebarMenuNode
  } from '../../../navigation/sidebar-menu/injection-key'
  import SidebarMenu from '../../../navigation/sidebar-menu/sidebar-menu.vue'
  import SidebarMenuBack from '../../../navigation/sidebar-menu/sidebar-menu-back/sidebar-menu-back.vue'
  import AppHeaderBrand from '../../app-header/app-header-brand.vue'
  import Sidebar, { type SidebarCollapsible } from '../../sidebar/sidebar.vue'
  import { revealActive } from '../lib/reveal-active'
  import ConsoleLayoutAccountRow from './console-layout-account-row.vue'

  defineOptions({ name: 'ConsoleLayoutSidebar' })

  interface Props {
    /** Whether the sidebar is drawn inside the compact drawer. */
    drawer: boolean
    /** Whether the layout shows the activity bar beside this sidebar. */
    activityBar: boolean
    /** How the sidebar collapses on wide layouts. */
    collapsible: SidebarCollapsible
    /** Whether the header shows the brand mark. */
    showBrand: boolean
    /** Where the brand mark links. */
    home: string
    /** Accessible name of the navigation landmark. */
    navigationLabel: string
    /** Test id of the layout that owns the sidebar. */
    layoutTestId: string
    /** The menu groups the sidebar lists. */
    groups: SidebarMenuGroupNode[]
    /** Key of the activity section the panel shows; empty without the activity bar. */
    activityKey: string
    /** Key of the section whose own panel follows the menu, for a section with no rows. */
    panelKey: string
    /** Id of the activity panel, the target of the activity bar's buttons. */
    activityPanelId: string
    /** Id of the current row. */
    activeKey: string
    /** Whether the secondary region renders. */
    showSecondary: boolean
    /** The signed-in account shown at the foot; none hides the row. */
    account: { name: string; src?: string } | null
    /** Whether the account row opens a menu. */
    accountMenu: boolean
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    navigate: [event: globalThis.MouseEvent, node: SidebarMenuNode]
    'account-select': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
  }>()

  const open = defineModel<boolean>('open', { default: true })
  const width = defineModel<number | null>('width', { default: null })
  const path = defineModel<string[]>('path', { default: () => [] })
  const openKeys = defineModel<string[]>('openKeys', { default: () => [] })

  defineSlots<{
    'sidebar-header'(props: { compact: boolean }): unknown
    'activity-panel'(props: { id: string; compact: boolean }): unknown
    'sidebar-secondary'(props: { rail: boolean; compact: boolean }): unknown
    'account-menu'(): unknown
  }>()

  const { t } = useTranslate({ consoleLayout: en.consoleLayout })

  const navEl = ref<globalThis.HTMLElement | null>(null)

  watch([() => props.activeKey, navEl], () => revealActive(navEl.value), { flush: 'post' })
</script>

<template>
  <Sidebar
    v-model:width="width"
    v-model:open="open"
    :resizable="!drawer"
    :collapsible="drawer ? false : collapsible"
    :max-width-token="activityBar ? '--container-3xs' : undefined"
    :shortcut="!drawer && !activityBar"
    :aria-label="navigationLabel"
    :data-testid="`${layoutTestId}__navigation`"
  >
    <template
      v-if="(!activityBar && (showBrand || !drawer)) || $slots['sidebar-header']"
      #header="{ rail }"
    >
      <div
        :data-rail="rail ? '' : undefined"
        class="group/rail -m-(--spacing-md) flex flex-col data-[rail]:-mx-(--spacing-xs)"
      >
        <div
          v-if="showBrand"
          class="flex h-(--height-bar-lg) shrink-0 items-center border-b border-(--border-default) px-(--spacing-md) group-data-[rail]/rail:justify-center group-data-[rail]/rail:px-0"
        >
          <AppHeaderBrand
            :href="home"
            :aria-label="t('consoleLayout.home')"
            class="px-(--spacing-xs)"
          >
            <Brand
              :variant="rail ? 'reduced' : 'default'"
              size="small"
            />
          </AppHeaderBrand>
        </div>
        <div
          v-if="$slots['sidebar-header'] && !rail"
          :data-testid="`${layoutTestId}__sidebar-header`"
          class="px-(--spacing-md) pt-[calc(var(--layout-boundary-start)-var(--layout-group-gap))] *:first:mt-[calc(var(--spacing-md)-var(--layout-boundary-start)+var(--layout-group-gap))]"
        >
          <slot
            name="sidebar-header"
            :compact="drawer"
          />
        </div>
      </div>
    </template>

    <div
      v-if="activityBar"
      :id="activityPanelId"
      ref="navEl"
      :data-testid="`${layoutTestId}__activity-panel`"
    >
      <SidebarMenu
        v-if="groups.length"
        :key="activityKey"
        v-model:path="path"
        v-model:open-keys="openKeys"
        :groups="groups"
        :active-key="activeKey"
        role="presentation"
        @navigate="(event, node) => emit('navigate', event, node)"
      >
        <SidebarMenuBack />
      </SidebarMenu>
      <slot
        v-else-if="activityKey"
        name="activity-panel"
        :id="activityKey"
        :compact="drawer"
      />
    </div>
    <div
      v-else
      ref="navEl"
      :data-drawer="drawer ? '' : undefined"
      :data-sidebar-header="$slots['sidebar-header'] ? '' : undefined"
      class="-mt-(--spacing-2xs) pt-(--layout-boundary-start) data-[drawer]:pt-(--spacing-2xs) data-[sidebar-header]:pt-(--layout-group-gap)"
    >
      <SidebarMenu
        v-model:path="path"
        v-model:open-keys="openKeys"
        :groups="groups"
        :active-key="activeKey"
        role="presentation"
        @navigate="(event, node) => emit('navigate', event, node)"
      >
        <SidebarMenuBack />
      </SidebarMenu>
      <slot
        v-if="panelKey"
        name="activity-panel"
        :id="panelKey"
        :compact="drawer"
      />
    </div>

    <template
      v-if="showSecondary"
      #secondary="{ rail }"
    >
      <slot
        name="sidebar-secondary"
        :rail="rail"
        :compact="drawer"
      />
    </template>

    <template
      v-if="account && !activityBar"
      #footer="{ rail }"
    >
      <ConsoleLayoutAccountRow
        :name="account.name"
        :src="account.src"
        :rail="rail"
        :menu="accountMenu"
        :menu-label="t('consoleLayout.accountMenu')"
        :rail-menu-label="t('consoleLayout.accountMenu')"
        :data-testid="`${layoutTestId}__account`"
        @select="(event, value) => emit('account-select', event, value)"
      >
        <slot name="account-menu" />
      </ConsoleLayoutAccountRow>
    </template>
  </Sidebar>
</template>
