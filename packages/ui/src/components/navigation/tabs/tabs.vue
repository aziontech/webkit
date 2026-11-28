<script setup lang="ts">
  import { computed, provide, ref, useAttrs, useId } from 'vue'

  import { logicalArrowKey, useDirection } from '../../../composables/use-direction'
  import { useItemRegistry } from '../../../composables/use-item-registry'
  import { cn } from '../../../utils/cn'
  import {
    type TabsContext,
    TabsInjectionKey,
    type TabsTabRegistration,
    type TabsValue
  } from './injection-key'
  import type { TabsSlideDirection } from './presets/transitions'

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

  const valueProp = computed(() => valueModel.value)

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
  const internalValue = ref<TabsValue | null>(props.defaultValue)
  const registry = useItemRegistry<TabsTabRegistration>()
  const tabIds = new Map<TabsValue, symbol>()
  const tabs = computed(() =>
    registry.items.value.flatMap((item) => (item.data ? [item.data] : []))
  )
  const slideDirection = ref<TabsSlideDirection>(null)
  const dir = useDirection()

  const isControlled = computed(() => valueProp.value !== undefined)

  const activeValue = computed<TabsValue | null>({
    get: () => (isControlled.value ? (valueProp.value ?? null) : internalValue.value),
    set: (next) => {
      if (!isControlled.value) {
        internalValue.value = next
      }

      valueModel.value = next
    }
  })

  const resolveSlideDirection = (
    current: TabsValue | null,
    next: TabsValue | null
  ): TabsSlideDirection => {
    if (current === null || next === null || current === next) {
      return null
    }

    const currentIndex = tabs.value.findIndex((tab) => tab.value === current)
    const nextIndex = tabs.value.findIndex((tab) => tab.value === next)

    if (currentIndex === -1 || nextIndex === -1 || currentIndex === nextIndex) {
      return null
    }

    return nextIndex > currentIndex ? 'right' : 'left'
  }

  const setValue = (next: TabsValue | null) => {
    slideDirection.value = resolveSlideDirection(activeValue.value, next)
    activeValue.value = next
  }

  const registerTab = (registration: TabsTabRegistration) => {
    const previous = tabIds.get(registration.value)
    if (previous) registry.unregister(previous)
    const id = Symbol(String(registration.value))
    tabIds.set(registration.value, id)
    registry.register(id, registration)

    if (activeValue.value === null && !registration.disabled) {
      setValue(registration.value)
    }
  }

  const attachTab = (tabValue: TabsValue, el: HTMLElement | null) => {
    const id = tabIds.get(tabValue)
    if (id) registry.attach(id, el)
  }

  const unregisterTab = (tabValue: TabsValue) => {
    const id = tabIds.get(tabValue)
    if (!id) return
    tabIds.delete(tabValue)
    registry.unregister(id)

    if (activeValue.value === tabValue) {
      const next = getEnabledTabs(tabs.value)[0]?.value ?? null
      setValue(next)
    }
  }

  const focusTab = (tabValue: TabsValue) => {
    const tab = tabs.value.find((entry) => entry.value === tabValue)
    tab?.el.value?.focus()
  }

  const idToken = (tabValue: TabsValue) =>
    String(tabValue).replace(
      /[^A-Za-z0-9-]/g,
      (char) => `_${char.codePointAt(0)?.toString(16) ?? ''}_`
    )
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
    const focused = manual
      ? (enabled.find((tab) => tab.el.value === globalThis.document?.activeElement)?.value ??
        activeValue.value)
      : activeValue.value

    const next = keyTarget(logicalArrowKey(event.key, dir.value), focused, enabled)
    if (next === undefined) return

    event.preventDefault()

    if (next !== null) {
      if (!manual) setValue(next)
      focusTab(next)
    }
  }

  const context: TabsContext = {
    testId: testId.value,
    baseId,
    value: activeValue,
    slideDirection,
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
