<script setup lang="ts">
  import { useEventListener } from '@vueuse/core'
  import { computed, inject, nextTick, onBeforeUnmount, ref, useAttrs, watch } from 'vue'

  import { useHoldsTabbable } from '../../../composables/use-holds-tabbable'
  import { cn } from '../../../utils/cn'
  import { type TabsContext, TabsInjectionKey, type TabsValue } from './injection-key'

  defineOptions({
    name: 'TabsContent',
    inheritAttrs: false
  })

  export interface TabsContentProps {
    /** Tab value this panel is bound to. */
    value: TabsValue
  }

  const props = defineProps<TabsContentProps>()

  defineSlots<{ default(): unknown }>()

  const attrs = useAttrs()
  const context = inject(TabsInjectionKey) as TabsContext | null

  if (!context) {
    throw new Error('Tabs.Content must be used within Tabs.')
  }

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'tabs-content')

  const isActive = computed(() => context.value.value === props.value)
  const panelEl = ref<HTMLElement | null>(null)
  const holdsTabbable = useHoldsTabbable(panelEl, isActive)

  const passthroughAttrs = computed(() => {
    const { class: omittedClass, ...rest } = attrs
    void omittedClass
    return rest
  })

  const tabId = computed(() => context.tabId(props.value))
  const panelId = computed(() => context.panelId(props.value))

  context.registerPanel(props.value)
  onBeforeUnmount(() => context.unregisterPanel(props.value))

  const disabled = computed(
    () => context.tabs.value.find((tab) => tab.value === props.value)?.disabled ?? false
  )

  const entering = ref(false)

  watch(isActive, (active, wasActive) => {
    entering.value = active && !wasActive
  })

  useEventListener(panelEl, 'beforematch', () => {
    if (isActive.value || disabled.value) return
    context.setValue(props.value)
    void nextTick(() => {
      entering.value = false
      if (!isActive.value) panelEl.value?.setAttribute('hidden', 'until-found')
    })
  })

  const PANEL_CLASS =
    'flex w-full flex-1 flex-col data-[entering]:data-[enter-from=end]:animate-content-enter-from-end ' +
    'data-[entering]:data-[enter-from=start]:animate-content-enter-from-start ' +
    'not-data-[enter-from]:data-[entering]:animate-content-enter motion-reduce:animate-none'
</script>

<template>
  <div
    ref="panelEl"
    :tabindex="holdsTabbable ? undefined : 0"
    data-slot="tabs-content"
    v-bind="passthroughAttrs"
    role="tabpanel"
    :id="panelId"
    :class="
      cn(
        'relative w-full shrink-0 flex-col not-[[hidden]]:flex not-[[hidden]]:pt-(--layout-group-gap)',
        attrs.class as string | undefined
      )
    "
    :data-testid="testId"
    :data-state="isActive ? 'active' : 'inactive'"
    :aria-labelledby="tabId"
    :hidden="isActive ? undefined : disabled ? true : 'until-found'"
  >
    <div
      :data-enter-from="context.enterFrom.value ?? undefined"
      :data-entering="entering || null"
      :class="PANEL_CLASS"
      @animationend.self="entering = false"
    >
      <slot />
    </div>
  </div>
</template>
