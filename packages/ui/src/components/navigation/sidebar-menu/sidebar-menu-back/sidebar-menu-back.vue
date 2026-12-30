<script setup lang="ts">
  import { type ComponentPublicInstance, computed, nextTick, ref, useAttrs, watch } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { cn } from '../../../../utils/cn'
  import { inlineScrollOf } from '../../../../utils/inline-scroll'
  import { safeHref } from '../../../../utils/safe-href'
  import { useSidebarMenuContext } from '../composables/use-sidebar-menu-context'
  import { useSidebarMenuTip } from '../composables/use-sidebar-menu-tip'
  import HostOutlet from '../parts/host-outlet.vue'

  defineOptions({
    name: 'SidebarMenuBack',
    inheritAttrs: false
  })

  export interface SidebarMenuBackProps {
    /** Names the menu root: the first crumb of the trail, and the destination of the single Back row from the first level. The root has no trigger to name itself. */
    label?: string
    /** The page Back links to. Set, Back renders a single anchor row that follows it instead of the trail, and renders at the root level too. */
    href?: string
  }

  const props = withDefaults(defineProps<SidebarMenuBackProps>(), {
    label: '',
    href: ''
  })

  defineSlots<{
    default?(): unknown
  }>()

  const ctx = useSidebarMenuContext()
  const attrs = useAttrs()
  const { t } = useTranslate({ sidebarMenu: en.sidebarMenu })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'sidebar-menu-back')

  const link = computed(() => safeHref(props.href))

  const isVisible = computed(
    () =>
      ctx.backHost.value !== null ||
      link.value !== null ||
      (!ctx.mounted.value && ctx.levels.value.length > 0)
  )

  const destination = computed(() => {
    const levels = ctx.levels.value
    return levels.length > 1 ? levels[levels.length - 2].label : props.label
  })

  const text = computed(() =>
    destination.value
      ? t('sidebarMenu.backTo', { label: destination.value })
      : t('sidebarMenu.back')
  )

  const { rail, tip } = useSidebarMenuTip(text)

  const isTrail = computed(() => !link.value && !rail.value)

  const rootLabel = computed(() => props.label || t('sidebarMenu.label'))

  const crumbs = computed(() => {
    const levels = ctx.levels.value
    return [
      { id: '', label: rootLabel.value, depth: 0 },
      ...levels.slice(0, -1).map((level, index) => ({ ...level, depth: index + 1 }))
    ]
  })

  const current = computed(() => ctx.levels.value[ctx.levels.value.length - 1]?.label ?? '')

  const ROOT_CLASS =
    'group relative flex h-(--height-row-md) w-full shrink-0 items-center gap-(--spacing-xs) ' +
    'rounded-(--shape-control) border-y border-transparent bg-clip-padding forced-colors:border-y-0 ' +
    'pe-(--spacing-xs) py-(--spacing-2xs) ps-(--spacing-2xs) ' +
    'text-(--text-default) ' +
    "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-(--bg-hover) before:opacity-0 before:content-[''] before:transition-opacity " +
    'before:duration-fast-02 before:ease-productive-entrance ' +
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-(--bg-active) after:opacity-0 after:content-[''] after:transition-opacity " +
    'after:duration-fast-02 after:ease-productive-entrance ' +
    'hover:before:opacity-100 focus-visible:before:opacity-100 active:after:opacity-100 ' +
    'motion-reduce:before:transition-none motion-reduce:after:transition-none ' +
    'focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sidebar-menu-ring-offset,var(--bg-canvas))] ' +
    'data-[rail]:size-8 data-[rail]:justify-center data-[rail]:p-0!'

  const ICON_CLASS =
    'az az-chevron-left size-4 shrink-0 leading-none text-[length:inherit] text-(--text-muted) ' +
    'group-hover:text-(--text-default) group-focus-visible:text-(--text-default) rtl:-scale-x-100'

  const TRAIL_CLASS =
    'relative mb-(--spacing-sm) flex w-full min-w-0 shrink-0 ps-[calc(var(--spacing-sm)-var(--spacing-2xs))]'

  const LIST_CLASS =
    'flex w-full min-w-0 flex-nowrap items-center overflow-x-auto overscroll-x-none [scrollbar-width:none] ' +
    'mask-[linear-gradient(to_right,transparent,black_var(--sidebar-menu-back-fade-left),black_calc(100%-var(--sidebar-menu-back-fade-right)),transparent)]'

  const CRUMB_CLASS =
    'inline-flex min-h-(--height-row-md) items-center whitespace-nowrap rounded-(--shape-control) px-(--spacing-2xs) ' +
    'text-start text-label-sm text-(--text-muted) underline-offset-4 ' +
    'hover:text-(--text-default) hover:underline focus-visible:text-(--text-default) ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none focus-ring-inset'

  const consumerClass = computed(() => attrs.class as string | undefined)

  const rootClass = computed(() => cn(ROOT_CLASS, consumerClass.value))

  const trailClass = computed(() => cn(TRAIL_CLASS, consumerClass.value))

  const trailEl = ref<HTMLElement | null>(null)

  const fade = (px: number) => `${px > 4 ? Math.min(24, Math.round(px)) : 0}px`

  const measure = () => {
    const el = trailEl.value
    if (!el) return
    const { start, end } = inlineScrollOf(el)
    const rtl = getComputedStyle(el).direction === 'rtl'
    el.style.setProperty('--sidebar-menu-back-fade-left', fade(rtl ? end : start))
    el.style.setProperty('--sidebar-menu-back-fade-right', fade(rtl ? start : end))
  }

  const showLast = async () => {
    await nextTick()
    const el = trailEl.value
    if (!el) return
    el.scrollLeft = getComputedStyle(el).direction === 'rtl' ? -el.scrollWidth : el.scrollWidth
    measure()
  }

  watch([trailEl, crumbs, current], showLast, { flush: 'post' })

  watch(
    trailEl,
    (el, _previous, onCleanup) => {
      if (!el || typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(measure)
      observer.observe(el)
      onCleanup(() => observer.disconnect())
    },
    { flush: 'post' }
  )

  const onCrumbClick = (depth: number) => ctx.popTo(depth)

  const registerElement = (el: globalThis.Element | ComponentPublicInstance | null) => {
    if (ctx.filterShown.value) return
    ctx.setBackElement(el as globalThis.HTMLElement | null)
  }
</script>

<template>
  <HostOutlet
    v-if="isVisible"
    :to="ctx.backHost.value"
  >
    <nav
      v-if="isTrail"
      data-slot="sidebar-menu-back"
      v-bind="$attrs"
      :aria-label="t('sidebarMenu.path')"
      :data-testid="testId"
      :class="trailClass"
    >
      <ol
        ref="trailEl"
        :class="LIST_CLASS"
        @scroll.passive="measure"
      >
        <template
          v-for="(crumb, index) in crumbs"
          :key="crumb.depth"
        >
          <li class="flex shrink-0 items-center">
            <button
              :ref="index === crumbs.length - 1 ? registerElement : undefined"
              type="button"
              :data-testid="`${testId}__crumb`"
              :class="CRUMB_CLASS"
              @click="onCrumbClick(crumb.depth)"
            >
              {{ crumb.label }}
            </button>
          </li>
          <li
            aria-hidden="true"
            class="flex shrink-0 items-center self-center"
          >
            <i class="az az-chevron-right size-4 shrink-0 leading-none text-(--text-muted)" />
          </li>
        </template>
        <li class="flex shrink-0 items-center">
          <span
            aria-current="location"
            :data-testid="`${testId}__current`"
            class="inline-flex min-h-(--height-row-md) items-center whitespace-nowrap px-(--spacing-2xs) text-label-sm text-(--text-default)"
          >
            {{ current }}
          </span>
        </li>
      </ol>
    </nav>
    <div
      v-else
      :data-rail="rail ? '' : undefined"
      class="relative mb-(--spacing-sm) w-full shrink-0 data-[rail]:flex data-[rail]:justify-center"
    >
      <component
        :is="tip.is"
        v-bind="tip.props"
      >
        <component
          :is="link ? 'a' : 'button'"
          :ref="registerElement"
          data-slot="sidebar-menu-back"
          v-bind="$attrs"
          :href="link ?? undefined"
          :type="link ? undefined : 'button'"
          :data-testid="testId"
          :data-rail="rail ? '' : undefined"
          :class="rootClass"
          @click="link || ctx.pop()"
        >
          <span
            class="relative flex size-8 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            <i
              :class="ICON_CLASS"
              aria-hidden="true"
              :data-testid="`${testId}__icon`"
            />
          </span>
          <span
            :data-rail="rail ? '' : undefined"
            class="relative min-w-0 flex-1 truncate text-start text-label-md data-[rail]:sr-only"
          >
            <slot>{{ text }}</slot>
          </span>
        </component>
      </component>
    </div>
  </HostOutlet>
</template>
