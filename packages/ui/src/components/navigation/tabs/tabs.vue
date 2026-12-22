<script setup lang="ts">
  import { computed, provide, ref, useAttrs, useId } from 'vue'

  import { logicalArrowKey, useDirection } from '../../../composables/use-direction'
  import { useEnterFrom } from '../../../composables/use-enter-from'
  import { useItemRegistry } from '../../../composables/use-item-registry'
  import { cn } from '../../../utils/cn'
  import { idToken } from '../../../utils/id-token'
  import { useTabsSelection } from './composables/use-tabs-selection'
  import {
    type TabsContext,
    TabsInjectionKey,
    type TabsTabRegistration,
    type TabsValue
  } from './injection-key'

  defineOptions({
    name: 'Tabs',
    inheritAttrs: false
  })

  /** How the arrow keys treat the active tab: select as focus moves, or only move focus until Enter or Space. */
  export type TabsActivationMode = 'automatic' | 'manual'

  export interface TabsProps {
    /** Initial active tab when uncontrolled. */
    defaultValue?: TabsValue | null
    /** `automatic` selects a tab as the arrow keys focus it; `manual` only moves focus, and Enter or Space selects. */
    activationMode?: TabsActivationMode
  }
  const props = withDefaults(defineProps<TabsProps>(), {
    defaultValue: null,
    activationMode: 'automatic'
  })

  defineSlots<{ default(): unknown }>()

  const valueModel = defineModel<TabsValue | null | undefined>({ default: undefined })

  const attrs = useAttrs()
  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'tabs')

  function getEnabledTabs(tabs: readonly TabsTabRegistration[]) {
    return tabs.filter((tab) => !tab.disabled)
  }

  function getNextTabValue(
    tabs: readonly TabsTabRegistration[],
    current: TabsValue | null,
    direction: 1 | -1
  ): TabsValue | null {
    const enabled = getEnabledTabs(tabs)

    if (!enabled.length) {
      return null
    }

    const currentIndex = enabled.findIndex((tab) => tab.value === current)
    const startIndex = currentIndex === -1 ? 0 : currentIndex
    const nextIndex = (startIndex + direction + enabled.length) % enabled.length

    return enabled[nextIndex]?.value ?? null
  }

  const baseId = useId()
  const registry = useItemRegistry<TabsTabRegistration, TabsValue>()
  const tabs = computed(() =>
    registry.items.value.flatMap((item) => (item.data ? [item.data] : []))
  )
  const dir = useDirection()

  const { activeValue, seed, release } = useTabsSelection(valueModel, props.defaultValue, tabs)

  const setValue = (next: TabsValue | null) => {
    activeValue.value = next
  }

  const registerTab = (registration: TabsTabRegistration) => {
    registry.register(registration.value, registration)
    seed(registration)
  }

  const attachTab = registry.attach

  const unregisterTab = (tabValue: TabsValue) => {
    registry.unregister(tabValue)
    release(tabValue)
  }

  const focusTab = (tabValue: TabsValue) => {
    const tab = tabs.value.find((entry) => entry.value === tabValue)
    tab?.el.value?.focus()
  }

  const tabId = (tabValue: TabsValue) => `${baseId}-tab-${idToken(tabValue)}`
  const panelId = (tabValue: TabsValue) => `${baseId}-panel-${idToken(tabValue)}`

  const panels = ref<TabsValue[]>([])

  const registerPanel = (tabValue: TabsValue) => {
    if (!panels.value.includes(tabValue)) panels.value = [...panels.value, tabValue]
  }

  const unregisterPanel = (tabValue: TabsValue) => {
    panels.value = panels.value.filter((entry) => entry !== tabValue)
  }

  const keyTarget = (
    key: string,
    focused: TabsValue | null,
    enabled: TabsTabRegistration[]
  ): TabsValue | null | undefined => {
    switch (key) {
      case 'ArrowRight':
        return getNextTabValue(tabs.value, focused, 1)
      case 'ArrowLeft':
        return getNextTabValue(tabs.value, focused, -1)
      case 'Home':
        return enabled[0]?.value ?? null
      case 'End':
        return enabled[enabled.length - 1]?.value ?? null
      default:
        return undefined
    }
  }

  const onListKeydown = (event: globalThis.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const enabled = getEnabledTabs(tabs.value)

    if (!enabled.length) {
      return
    }

    const manual = props.activationMode === 'manual'
    const focused =
      enabled.find((tab) => tab.el.value === globalThis.document?.activeElement)?.value ??
      activeValue.value

    const next = keyTarget(logicalArrowKey(event.key, dir.value), focused, enabled)
    if (next === undefined) return

    event.preventDefault()

    if (next !== null) {
      if (!manual) setValue(next)
      focusTab(next)
    }
  }

  const tabStop = computed<TabsValue | null>(() => {
    const enabled = getEnabledTabs(tabs.value)
    return enabled.some((tab) => tab.value === activeValue.value)
      ? activeValue.value
      : (enabled[0]?.value ?? null)
  })

  const { enterFrom } = useEnterFrom(() => tabs.value.map((tab) => tab.value), activeValue)

  const context: TabsContext = {
    testId: testId.value,
    baseId,
    value: activeValue,
    tabStop,
    enterFrom,
    setValue,
    registerTab,
    attachTab,
    unregisterTab,
    tabs,
    focusTab,
    onListKeydown,
    tabId,
    panelId,
    panels,
    registerPanel,
    unregisterPanel
  }

  provide(TabsInjectionKey, context)

  const passthroughAttrs = computed(() => {
    const { class: omittedClass, ...rest } = attrs
    void omittedClass
    return rest
  })
</script>

<template>
  <div
    data-slot="tabs"
    v-bind="passthroughAttrs"
    :class="
      cn('relative isolate flex w-full flex-col items-start', attrs.class as string | undefined)
    "
    :data-testid="testId"
    data-tabs-root=""
    data-tab-view-root=""
    data-orientation="horizontal"
  >
    <slot />
  </div>
</template>
