<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Brand from '../../../content/brand/brand.vue'
  import type { DropdownMenuItemValue } from '../../../navigation/dropdown-menu/injection-key'
  import AppHeaderBrand from '../../app-header/app-header-brand.vue'
  import ConsoleLayoutAccountRow from './console-layout-account-row.vue'
  import type { ConsoleLayoutActivity } from './console-layout-activity-bar.vue'
  import ConsoleLayoutActivityBar from './console-layout-activity-bar.vue'

  defineOptions({ name: 'ConsoleLayoutActivityNavigation' })

  interface Props {
    /** Whether the activity bar is drawn; without it only the sidebar renders. */
    bar: boolean
    /** Whether the navigation is drawn inside the compact drawer. */
    drawer: boolean
    /** The sections, one button each. */
    activities: ConsoleLayoutActivity[]
    /** Key of the section the sidebar shows. */
    selectedKey: string
    /** Whether the sidebar beside the bar is open. */
    open: boolean
    /** Id of the panel the buttons control. */
    panelId: string
    /** Whether the bar shows the brand tile. */
    showBrand: boolean
    /** Where the brand mark links. */
    home: string
    /** Test id of the layout that owns the bar. */
    layoutTestId: string
    /** The signed-in account shown at the foot; none hides the row. */
    account: { name: string; src?: string } | null
  }

  defineProps<Props>()

  const emit = defineEmits<{
    select: [event: MouseEvent, id: string]
    toggle: []
    'account-select': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
  }>()

  defineSlots<{
    default(): unknown
    secondary?(): unknown
    'account-menu'?(): unknown
  }>()

  const { t } = useTranslate({ consoleLayout: en.consoleLayout })
</script>

<template>
  <div
    v-if="bar"
    class="flex h-full min-h-0 w-full"
  >
    <ConsoleLayoutActivityBar
      :activities="activities"
      :selected-key="selectedKey"
      :open="open"
      :collapsible="!drawer"
      :panel-id="panelId"
      :aria-label="t('consoleLayout.activityBar')"
      :data-testid="`${layoutTestId}__activity`"
      @select="(event, id) => emit('select', event, id)"
      @toggle="emit('toggle')"
    >
      <template
        v-if="showBrand"
        #brand
      >
        <AppHeaderBrand
          :href="home"
          :aria-label="t('consoleLayout.home')"
        >
          <span
            :data-testid="`${layoutTestId}__brand-tile`"
            class="flex size-8 items-center justify-center rounded-(--shape-button) bg-(--bg-contrast)"
          >
            <Brand
              variant="reduced"
              size="small"
              decorative
            />
          </span>
        </AppHeaderBrand>
      </template>
      <template
        v-if="$slots['secondary']"
        #secondary
      >
        <slot name="secondary" />
      </template>
      <template
        v-if="account"
        #account
      >
        <ConsoleLayoutAccountRow
          :name="account.name"
          :src="account.src"
          rail
          :menu="Boolean($slots['account-menu'])"
          :menu-label="t('consoleLayout.accountMenu')"
          :rail-menu-label="t('consoleLayout.accountMenu')"
          :data-testid="`${layoutTestId}__account`"
          @select="(event, value) => emit('account-select', event, value)"
        >
          <slot name="account-menu" />
        </ConsoleLayoutAccountRow>
      </template>
    </ConsoleLayoutActivityBar>
    <div
      :data-drawer="drawer || null"
      class="relative flex h-full min-h-0 min-w-0 data-drawer:flex-1"
    >
      <slot />
    </div>
  </div>
  <slot v-else />
</template>
