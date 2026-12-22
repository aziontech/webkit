<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref, useAttrs, watch } from 'vue'

  import { cn } from '../../../utils/cn'
  import { safeHref } from '../../../utils/safe-href'
  import {
    useNavigationMenuContext,
    useOptionalNavigationMenuItemContext
  } from './composables/use-navigation-menu-context'
  import { useNavigationMenuListHighlightContext } from './composables/use-navigation-menu-list-highlight-context'
  import { createChangeEventDetails } from './composables/use-navigation-menu-root'
  import { resolveHostElement } from './lib/host-element'
  import { isHoverPointer } from './lib/hover-pointer'

  defineOptions({ name: 'NavigationMenuTrigger', inheritAttrs: false })

  export interface NavigationMenuTriggerProps {
    /** Renders as a plain link when set. */
    href?: string
    /** Marks the link as the current page. */
    active?: boolean
    /** Closes the menu when the link is clicked. */
    closeOnClick?: boolean
  }

  const props = withDefaults(defineProps<NavigationMenuTriggerProps>(), {
    href: '',
    active: false,
    closeOnClick: false
  })

  defineSlots<{ default(): unknown }>()

  const attrs = useAttrs()
  const passthroughAttrs = computed(() => {
    const { class: omittedClass, ...rest } = attrs
    void omittedClass
    return rest
  })
  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'navigation-menu-trigger'
  )

  const root = useNavigationMenuContext()
  const listHighlight = useNavigationMenuListHighlightContext()
  const itemContext = useOptionalNavigationMenuItemContext()
  const controlEl = ref<HTMLElement | null>(null)

  const isLink = computed(() => props.href !== '')
  const isActive = computed(() => props.active || (itemContext?.active.value ?? false))

  const itemOpen = computed(() => itemContext?.open.value ?? false)
  const itemValueResolved = computed(() => itemContext?.itemValue.value ?? '')
  const controlsId = computed(() =>
    !isLink.value && itemOpen.value ? itemContext?.contentId : undefined
  )

  const componentTag = computed(() => (isLink.value ? 'a' : 'button'))

  const ROOT_CLASS =
    'relative z-1 inline-flex min-w-0 max-w-full cursor-pointer items-center gap-(--spacing-xs) pointer-coarse:min-h-(--height-touch) ' +
    'rounded-(--shape-button) bg-transparent px-(--spacing-sm) py-(--spacing-xs) ' +
    'no-underline transition-colors duration-moderate-02 ease-productive-entrance motion-reduce:transition-none ' +
    'text-label-md text-(--text-default) ' +
    'focus-ring-offset ' +
    'data-[popup-open]:text-(--text-default) data-[pressed]:text-(--text-default) data-[active]:text-(--text-default) ' +
    'group-data-[pending]/navigation-menu-highlight:data-[active]:bg-(--navigation-menu-highlight-background)'

  const resolveElement = () => resolveHostElement(controlEl.value)

  const registeredLinkEl = ref<HTMLElement | null>(null)

  const syncLinkRegistration = (element: HTMLElement | null) => {
    if (registeredLinkEl.value && registeredLinkEl.value !== element)
      root.unregisterLink(registeredLinkEl.value)
    registeredLinkEl.value = element
    if (element) root.registerLink(element)
  }

  const syncTriggerRegistration = () => {
    const element = resolveElement()

    if (isLink.value) {
      syncLinkRegistration(element)
      return
    }

    syncLinkRegistration(null)

    if (!itemContext || !element) {
      return
    }

    root.registerTrigger(itemValueResolved.value, element)
  }

  const assertItemContext = () => {
    if (!itemContext) {
      throw new Error(
        'NavigationMenu.Trigger must be used within NavigationMenu.Item when opening a submenu.'
      )
    }
  }

  const openedByHover = ref(false)

  const onPointerenter = (event: globalThis.PointerEvent) => {
    if (!isHoverPointer(event)) {
      return
    }

    listHighlight?.setTarget(resolveElement())

    if (isLink.value) {
      return
    }

    assertItemContext()
    openedByHover.value = true
    root.cancelTimers()
    root.scheduleOpen(
      itemValueResolved.value,
      createChangeEventDetails('trigger-hover', event, resolveElement() ?? undefined)
    )
  }

  const onPointerleave = (event: globalThis.PointerEvent) => {
    if (!isHoverPointer(event)) {
      return
    }

    listHighlight?.onTargetPointerleave(event, resolveElement())

    if (isLink.value) {
      return
    }

    root.scheduleClose(
      createChangeEventDetails('trigger-hover', event, resolveElement() ?? undefined)
    )
  }

  const onKeydown = (event: globalThis.KeyboardEvent) => {
    if (isLink.value) {
      root.onLinkKeydown(event)
      return
    }

    root.onTriggerKeydown(event)
  }

  const onClick = (event: globalThis.MouseEvent) => {
    if (isLink.value) {
      if (!props.closeOnClick) {
        return
      }

      root.setValue(
        null,
        createChangeEventDetails(
          'link-press',
          event,
          resolveHostElement(event.currentTarget as HTMLElement | null) ?? undefined
        )
      )
      return
    }

    assertItemContext()
    root.cancelTimers()
    if (itemOpen.value && openedByHover.value && event.detail > 0) {
      openedByHover.value = false
      return
    }
    openedByHover.value = false
    const nextValue = itemOpen.value ? null : itemValueResolved.value
    root.setValue(
      nextValue,
      createChangeEventDetails('trigger-press', event, resolveElement() ?? undefined)
    )
  }

  onMounted(syncTriggerRegistration)

  watch(controlEl, syncTriggerRegistration)

  watch(
    () => (isLink.value && isActive.value ? resolveElement() : null),
    (element, _previous, onCleanup) => {
      if (!element) return
      listHighlight?.setCurrent(element)
      onCleanup(() => listHighlight?.releaseCurrent(element))
    },
    { flush: 'post' }
  )

  watch(itemOpen, (open) => {
    if (!open) {
      openedByHover.value = false
      return
    }

    if (!isLink.value) {
      listHighlight?.setTarget(resolveElement())
    }
  })

  onUnmounted(() => {
    syncLinkRegistration(null)
    if (!isLink.value && itemContext) {
      root.unregisterTrigger(itemValueResolved.value)
    }
  })
</script>

<template>
  <component
    :is="componentTag"
    ref="controlEl"
    :id="!isLink ? itemContext?.triggerId : undefined"
    data-slot="navigation-menu-trigger"
    v-bind="passthroughAttrs"
    :href="isLink ? (safeHref(href) ?? undefined) : undefined"
    :type="isLink ? undefined : 'button'"
    :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
    :data-testid="testId"
    :aria-expanded="!isLink ? itemOpen : undefined"
    :aria-controls="controlsId"
    :aria-current="isLink && isActive ? 'page' : undefined"
    :data-active="isLink && isActive ? '' : undefined"
    :data-popup-open="!isLink && itemOpen ? '' : undefined"
    :data-pressed="!isLink && itemOpen ? '' : undefined"
    @pointerenter="onPointerenter"
    @pointerleave="onPointerleave"
    @click="onClick"
    @keydown="onKeydown"
  >
    <span class="min-w-0 truncate"><slot /></span>
    <span
      v-if="!isLink"
      class="inline-flex shrink-0 transition-transform duration-moderate-02 ease-productive-entrance motion-reduce:transition-none data-[state=open]:rotate-180"
      aria-hidden="true"
      :data-testid="`${testId}__icon`"
      :data-state="itemOpen ? 'open' : 'closed'"
    >
      <i class="az az-chevron-down" />
    </span>
  </component>
</template>
