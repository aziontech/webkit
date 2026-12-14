<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, ref, useAttrs } from 'vue'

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
        'relative flex w-full shrink-0 flex-col pt-(--layout-group-gap) data-[state=inactive]:hidden',
        attrs.class as string | undefined
      )
    "
    :data-testid="testId"
    :data-state="isActive ? 'active' : 'inactive'"
    :aria-labelledby="tabId"
    :hidden="!isActive ? true : undefined"
  >
    <Transition
      enter-active-class="
        data-[enter-from=end]:animate-content-enter-from-end
        data-[enter-from=start]:animate-content-enter-from-start
        not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
      "
    >
      <div
        v-if="isActive"
        :data-enter-from="context.enterFrom.value ?? undefined"
        class="flex w-full flex-1 flex-col"
      >
        <slot />
      </div>
    </Transition>
  </div>
</template>
