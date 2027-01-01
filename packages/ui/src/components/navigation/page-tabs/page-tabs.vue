<script setup lang="ts">
  import { computed, defineAsyncComponent, ref, useAttrs } from 'vue'

  import { useScrollClearance } from '../../../composables/use-scroll-clearance'
  import type { DropdownMenuItemData, DropdownMenuItemValue } from '../dropdown-menu/injection-key'
  import type { TabsValue } from '../tabs/injection-key'
  import TabsRoot from '../tabs/tabs.vue'
  import TabsList, { type TabsListAlign } from '../tabs/tabs-list.vue'

  defineOptions({
    name: 'PageTabs',
    inheritAttrs: false
  })

  /** The page column the tab row lines up with. */
  export type PageTabsColumn = 'full' | 'data' | 'form' | 'focused'

  export interface PageTabsProps {
    /** The page column the tab row lines up with: the full width, or the data, form or focused column below it. */
    column?: PageTabsColumn
    /** Where the tab triggers sit in the row: at the start edge, or centred. Passed to Tabs.List. */
    align?: TabsListAlign
    /** Actions of the whole resource, in one … menu that ends the line of the tabs on every tab and at every width. With no item, no `logsHref` and no `metricsHref`, no menu. */
    menu?: DropdownMenuItemData[]
    /** Address of the Events page filtered to the resource; adds View logs to the … menu. Empty leaves it out. */
    logsHref?: string
    /** Address of the Metrics page filtered to the resource; adds View metrics to the … menu. Empty leaves it out. */
    metricsHref?: string
    /** Accessible name and tooltip of the … menu. Empty uses the locale catalog (`Resource actions`). */
    menuLabel?: string
  }

  withDefaults(defineProps<PageTabsProps>(), {
    column: 'full',
    align: 'start',
    menu: () => [],
    logsHref: '',
    metricsHref: '',
    menuLabel: ''
  })

  const emit = defineEmits<{
    /** An action of the … menu was picked; `value` is the value of the item, `logs` for View logs and `metrics` for View metrics. */
    'menu-select': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const value = defineModel<TabsValue | null>({ default: null })

  defineSlots<{
    /** One Tabs.Trigger per section of the resource. */
    default(): unknown
    /** The actions the whole resource owns, on the right of the strip: a staged-changes Tag, Deploy. */
    actions(): unknown
  }>()

  const ResourceActions = defineAsyncComponent(
    () => import('../../action/resource-actions/resource-actions.vue')
  )

  const attrs = useAttrs()
  const rootEl = ref<HTMLElement | null>(null)
  useScrollClearance(rootEl)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'page-tabs')

  const ROW_CLASS =
    'layout-boundary-inline flex items-center gap-(--spacing-sm) py-(--spacing-sm) @max-xl/page-tabs:flex-wrap ' +
    'group-data-[column=data]/page-tabs:layout-column group-data-[column=focused]/page-tabs:layout-column-focused group-data-[column=form]/page-tabs:layout-column-form'
</script>

<template>
  <div
    ref="rootEl"
    data-slot="page-tabs"
    v-bind="$attrs"
    :data-testid="testId"
    :data-column="column"
    class="group/page-tabs @container/page-tabs border-b border-(--border-default)"
  >
    <div
      :data-testid="`${testId}__row`"
      :class="ROW_CLASS"
    >
      <div class="flex min-w-0 flex-1">
        <TabsRoot
          v-model="value"
          :data-testid="`${testId}__tabs`"
          class="w-full"
        >
          <TabsList :align="align">
            <slot />
          </TabsList>
        </TabsRoot>
      </div>
      <div
        v-if="$slots['actions']"
        :data-testid="`${testId}__actions`"
        class="flex min-h-(--height-control-md) shrink-0 items-center gap-(--spacing-xs) @max-xl/page-tabs:order-last @max-xl/page-tabs:basis-full @max-xl/page-tabs:justify-end"
      >
        <slot name="actions" />
      </div>
      <div
        v-if="menu.length || logsHref || metricsHref"
        :data-testid="`${testId}__menu`"
        class="flex size-(--height-control-md) shrink-0 items-center justify-center"
      >
        <ResourceActions
          :items="menu"
          :logs-href="logsHref"
          :metrics-href="metricsHref"
          :label="menuLabel"
          size="medium"
          :data-testid="`${testId}__dropdown`"
          @select="(event, value) => emit('menu-select', event, value)"
        />
      </div>
    </div>
  </div>
</template>
