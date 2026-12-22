<script setup lang="ts">
  import {
    computed,
    type CSSProperties,
    nextTick,
    ref,
    type StyleValue,
    useAttrs,
    watch
  } from 'vue'

  import { cn } from '../../../utils/cn'
  import {
    provideNavigationMenuPanelContext,
    useNavigationMenuContext,
    useNavigationMenuItemContext
  } from './composables/use-navigation-menu-context'
  import { useTransitionStatus } from './composables/use-transition-status'
  import { resolveHostElement } from './lib/host-element'
  import { waitForCloseTransition } from './presets/animations'

  defineOptions({ name: 'NavigationMenuContent', inheritAttrs: false })

  export interface NavigationMenuContentProps {
    /** Keeps content mounted when closed. */
    keepMounted?: boolean
  }

  const props = withDefaults(defineProps<NavigationMenuContentProps>(), {
    keepMounted: false
  })

  defineSlots<{ default(): unknown }>()

  const attrs = useAttrs()
  const passthroughAttrs = computed(() => {
    const rest = { ...attrs }
    delete rest.class
    delete rest.style
    delete rest['data-testid']
    return rest
  })
  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'navigation-menu-content'
  )

  const root = useNavigationMenuContext()
  const item = useNavigationMenuItemContext()
  provideNavigationMenuPanelContext(item)
  const contentEl = ref<HTMLElement | null>(null)

  const contentOpen = computed(() => root.menuPopupMounted.value && item.itemOpen.value)

  const { mounted, setMounted, transitionStatus } = useTransitionStatus(() => contentOpen.value)

  const viewportTarget = computed(() => root.viewportTargetEl.value)

  const ROOT_CLASS =
    'box-border transition duration-moderate-01 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[starting-style]:opacity-0 data-[starting-style]:transition-none data-[ending-style]:opacity-0 ' +
    'data-[starting-style]:data-[activation-direction=left]:-translate-x-6 ' +
    'data-[starting-style]:data-[activation-direction=right]:translate-x-6 ' +
    'data-[starting-style]:data-[activation-direction=up]:-translate-y-6 ' +
    'data-[starting-style]:data-[activation-direction=down]:translate-y-6 ' +
    'data-[ending-style]:data-[activation-direction=left]:translate-x-6 ' +
    'data-[ending-style]:data-[activation-direction=right]:-translate-x-6 ' +
    'data-[ending-style]:data-[activation-direction=up]:translate-y-6 ' +
    'data-[ending-style]:data-[activation-direction=down]:-translate-y-6 ' +
    'p-(--spacing-md)'

  const isExiting = computed(() => !contentOpen.value && mounted.value)

  const exitWidth = ref<number | null>(null)

  const contentDataAttrs = computed(() => ({
    'data-state': contentOpen.value ? 'open' : 'closed',
    'data-starting-style': transitionStatus.value === 'starting' ? '' : undefined,
    'data-ending-style': transitionStatus.value === 'ending' ? '' : undefined,
    'data-activation-direction': root.activationDirection.value ?? undefined
  }))

  const contentStyle = computed((): CSSProperties | undefined =>
    isExiting.value
      ? {
          position: 'absolute',
          top: '0',
          left: '0',
          width: exitWidth.value != null ? `${exitWidth.value}px` : '100%'
        }
      : undefined
  )

  const shouldRender = computed(() => mounted.value || props.keepMounted)

  watch(contentEl, (target) => {
    const element = resolveHostElement(target)

    if (contentOpen.value && element) {
      root.setCurrentContentEl(element)
    }
  })

  watch(contentOpen, (open) => {
    const element = resolveHostElement(contentEl.value)

    if (open && element) {
      root.setCurrentContentEl(element)
      return
    }

    if (!open && element) {
      exitWidth.value = element.getBoundingClientRect().width || null
    }
  })

  watch(
    () => transitionStatus.value,
    async (status) => {
      if (status !== 'ending') {
        return
      }

      await nextTick()
      await waitForCloseTransition(resolveHostElement(contentEl.value))

      if (!contentOpen.value) {
        setMounted(false)
      }
    }
  )

  watch(
    () => root.menuPopupMounted.value,
    (popupMounted) => {
      if (!popupMounted) {
        setMounted(false)
      }
    }
  )
</script>

<template>
  <Teleport
    v-if="viewportTarget && shouldRender"
    :to="viewportTarget"
  >
    <div
      ref="contentEl"
      data-slot="navigation-menu-content"
      role="region"
      v-bind="{ ...passthroughAttrs, ...contentDataAttrs }"
      :id="item.contentId"
      :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
      :style="[attrs.style as StyleValue, contentStyle]"
      :data-testid="testId"
      :aria-labelledby="item.triggerId"
    >
      <slot />
    </div>
  </Teleport>
</template>
