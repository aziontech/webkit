<script setup lang="ts">
  import { computed, onScopeDispose, ref, useAttrs, useId, watch, watchEffect } from 'vue'

  import { cn } from '../../../utils/cn'
  import { safeHref } from '../../../utils/safe-href'
  import { attrsWithoutClass } from '../../overlay/parts/attrs-without-class'
  import { useNavigationMenuContext } from './composables/use-navigation-menu-context'
  import { useNavigationMenuListHighlight } from './composables/use-navigation-menu-list-highlight'
  import { provideNavigationMenuListHighlightContext } from './composables/use-navigation-menu-list-highlight-context'
  import { createChangeEventDetails } from './composables/use-navigation-menu-root'

  defineOptions({ name: 'NavigationMenuList', inheritAttrs: false })

  export interface NavigationMenuListProps {
    /** Group heading for column lists inside content panels. */
    label?: string
    /** Optional marker rendered before the group heading. */
    prefix?: string
    /** When set, the group heading is itself a link to the section's own page. */
    href?: string
    /** Shows the sliding highlight on the root horizontal list. */
    showHighlight?: boolean
  }

  const props = withDefaults(defineProps<NavigationMenuListProps>(), {
    label: undefined,
    prefix: '',
    href: '',
    showHighlight: true
  })

  defineSlots<{ default(): unknown }>()

  const attrs = useAttrs()
  const passthroughAttrs = computed(() => attrsWithoutClass(attrs))
  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'navigation-menu-list'
  )

  const root = useNavigationMenuContext()
  const headingId = useId()
  const listContainerEl = ref<HTMLElement | null>(null)
  const selectorEl = ref<HTMLElement | null>(null)

  const isGroup = computed(() => props.label != null && props.label !== '')

  const isLabelLink = computed(() => props.href !== '')

  const onLabelClick = (event: globalThis.MouseEvent) => {
    root.setValue(
      null,
      createChangeEventDetails('link-press', event, event.currentTarget as HTMLElement)
    )
  }

  const useHighlight = computed(() => props.showHighlight && !isGroup.value)

  const {
    selectorStyle,
    visible,
    setTarget,
    setCurrent,
    releaseCurrent,
    onTargetPointerleave,
    onListPointerleave
  } = useNavigationMenuListHighlight(listContainerEl, root)

  const settled = ref(false)
  let settleFrame = 0
  watch(visible, (shown) => {
    if (!shown || settled.value || settleFrame) return
    settleFrame = globalThis.requestAnimationFrame(() => {
      settled.value = true
    })
  })
  onScopeDispose(() => {
    if (settleFrame) globalThis.cancelAnimationFrame(settleFrame)
  })

  if (useHighlight.value) {
    provideNavigationMenuListHighlightContext({
      setTarget,
      setCurrent,
      releaseCurrent,
      onTargetPointerleave
    })
  }

  watchEffect(() => {
    if (selectorEl.value) Object.assign(selectorEl.value.style, selectorStyle.value)
  })

  const ROOT_CLASS = 'relative z-1 m-0 flex list-none items-center gap-(--spacing-xs) p-0'

  const VERTICAL_CLASS = 'flex-col items-stretch'

  const isVertical = computed(() => root.menuOrientation.value === 'vertical')

  const LABEL_LINK_CLASS =
    'flex shrink-0 items-center border border-transparent border-b-(--border-default) mx-(--spacing-md) pb-(--spacing-xs) mb-(--spacing-xs) text-overline-xs text-(--text-muted) ' +
    'cursor-pointer no-underline transition-colors duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:text-(--text-default) focus-ring-offset'

  const SELECTOR_CLASS =
    'pointer-events-none absolute top-0 left-0 z-0 rounded-(--shape-button) bg-(--navigation-menu-highlight-background) transition duration-moderate-02 ' +
    'ease-productive-entrance motion-reduce:transition-none ' +
    'group-data-[pending]/navigation-menu-highlight:opacity-0! group-data-[pending]/navigation-menu-highlight:transition-none'
</script>

<template>
  <div
    v-if="isGroup"
    class="flex flex-col"
    role="group"
    :aria-labelledby="headingId"
    :data-testid="`${testId}__group`"
  >
    <a
      v-if="isLabelLink"
      :id="headingId"
      :href="safeHref(href) ?? undefined"
      :class="LABEL_LINK_CLASS"
      :data-testid="`${testId}__label`"
      @click="onLabelClick"
    >
      <span
        v-if="prefix"
        class="shrink-0"
        aria-hidden="true"
        >{{ prefix }}</span
      >
      <span class="min-w-0 flex-1 truncate">{{ label }}</span>
    </a>
    <div
      v-else
      :id="headingId"
      class="flex shrink-0 items-center border border-transparent border-b-(--border-default) mx-(--spacing-md) pb-(--spacing-xs) mb-(--spacing-xs) text-overline-xs text-(--text-muted)"
      :data-testid="`${testId}__label`"
    >
      <span
        v-if="prefix"
        class="shrink-0"
        aria-hidden="true"
        >{{ prefix }}</span
      >
      <span class="min-w-0 flex-1 truncate">{{ label }}</span>
    </div>
    <ul
      v-bind="passthroughAttrs"
      :class="cn('m-0 flex list-none flex-col p-0', attrs.class as string | undefined)"
      role="list"
      :data-testid="testId"
      data-slot="navigation-menu-list"
    >
      <slot />
    </ul>
  </div>
  <div
    v-else-if="useHighlight"
    ref="listContainerEl"
    class="group/navigation-menu-highlight relative"
    :data-pending="settled ? undefined : ''"
    :data-testid="`${testId}__highlight`"
    @pointerleave="onListPointerleave"
  >
    <span
      ref="selectorEl"
      aria-hidden="true"
      :class="SELECTOR_CLASS"
      :data-testid="`${testId}__selector`"
    />
    <ul
      v-bind="passthroughAttrs"
      :class="cn(ROOT_CLASS, isVertical && VERTICAL_CLASS, attrs.class as string | undefined)"
      role="list"
      :data-testid="testId"
      data-slot="navigation-menu-list"
      :data-state="root.menuOpen.value ? 'open' : 'closed'"
    >
      <slot />
    </ul>
  </div>
  <ul
    v-else
    v-bind="passthroughAttrs"
    :class="cn(ROOT_CLASS, isVertical && VERTICAL_CLASS, attrs.class as string | undefined)"
    role="list"
    :data-testid="testId"
    data-slot="navigation-menu-list"
    :data-state="root.menuOpen.value ? 'open' : 'closed'"
  >
    <slot />
  </ul>
</template>
