<script setup lang="ts">
  import {
    type ComponentPublicInstance,
    computed,
    inject,
    nextTick,
    ref,
    shallowRef,
    useAttrs,
    watch
  } from 'vue'

  import { cn } from '../../../../utils/cn'
  import { SidebarInjectionKey } from '../../../layout/sidebar/injection-key'
  import { useSidebarMenuContext } from '../composables/use-sidebar-menu-context'
  import { useSidebarMenuSubContext } from '../composables/use-sidebar-menu-sub-context'
  import {
    collapseHeightOnEnter,
    collapseHeightOnLeave,
    getMenuLevelTransitionStyle,
    MENU_LEVEL_ENTER_MS
  } from '../presets/transitions'

  defineOptions({
    name: 'SidebarMenuSubContent',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const ctx = useSidebarMenuContext()
  const sub = useSidebarMenuSubContext()
  const attrs = useAttrs()
  const sidebar = inject(SidebarInjectionKey, null)

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'sidebar-menu-sub-content'
  )

  const isDrill = computed(() => sub.type.value === 'drill')
  const isCurrent = computed(() => ctx.isCurrentLevel(sub.id))
  const isMounted = computed(() => ctx.isLevelMounted(sub.id))

  const wasRestored = ref(isMounted.value)
  watch(isMounted, (mounted) => {
    if (!mounted) wasRestored.value = false
  })

  const canTeleport = computed(() => isDrill.value && ctx.levelHost.value !== null)

  const ready = ref(false)

  watch(
    canTeleport,
    (on) => {
      if (!on || ready.value) return
      nextTick(() => {
        ready.value = true
      })
    },
    { immediate: true }
  )

  const enterFromClass = computed(() =>
    wasRestored.value && !ctx.enterOnMount.value
      ? ''
      : 'motion-safe:translate-x-(--spacing-md)! rtl:motion-safe:-translate-x-(--spacing-md)! motion-safe:opacity-0'
  )

  const motion = computed(() => {
    const levels = ctx.levels.value
    const index = levels.findIndex((level) => level.id === sub.id)
    if (index === -1) return ctx.motion.value
    return index >= levels.length - 2 ? ctx.motion.value : 'none'
  })

  const INLINE_CLASS =
    'relative m-0 flex w-full list-none flex-col p-0 ' +
    '[--sidebar-menu-indent:calc(var(--spacing-sm)+var(--spacing-xs))] ' +
    '[--sidebar-menu-rail-x:var(--spacing-sm)] ' +
    'ps-(--sidebar-menu-indent) ' +
    '[&>li]:relative ' +
    '[&>li]:before:pointer-events-none [&>li]:before:absolute [&>li]:before:top-0 [&>li]:before:start-[calc(var(--sidebar-menu-rail-x)-var(--sidebar-menu-indent))] [&>li]:before:h-4 ' +
    '[&>li]:before:w-[calc(var(--sidebar-menu-indent)-var(--sidebar-menu-rail-x))] [&>li]:before:rounded-es-(--shape-control) [&>li]:before:border-b [&>li]:before:border-s ' +
    "[&>li]:before:border-(--border-default) [&>li]:before:content-[''] " +
    '[&>li]:after:pointer-events-none [&>li]:after:absolute [&>li]:after:top-4 [&>li]:after:bottom-0 [&>li]:after:start-[calc(var(--sidebar-menu-rail-x)-var(--sidebar-menu-indent))] ' +
    "[&>li]:after:w-0 [&>li]:after:border-s [&>li]:after:border-(--border-default) [&>li]:after:content-[''] " +
    '[&>li:last-child]:after:hidden'

  const DRILL_CLASS =
    'relative z-10 flex w-full list-none flex-col ' +
    'data-[motion=push]:bg-[var(--sidebar-menu-slide-surface,var(--bg-surface))] ' +
    'data-[motion=pop]:bg-[var(--sidebar-menu-slide-surface,var(--bg-surface))] ' +
    'data-[state=open]:translate-x-0 ' +
    'data-[state=closed]:z-0 ' +
    'data-[state=closed]:absolute data-[state=closed]:inset-x-0 data-[state=closed]:top-0 ' +
    'data-[state=closed]:-translate-x-(--spacing-md) ' +
    'data-[state=closed]:data-[motion=pop]:translate-x-(--spacing-md) ' +
    'rtl:data-[state=closed]:translate-x-(--spacing-md) ' +
    'rtl:data-[state=closed]:data-[motion=pop]:-translate-x-(--spacing-md) ' +
    'data-[state=closed]:opacity-0 ' +
    'data-[state=closed]:motion-reduce:hidden ' +
    'motion-reduce:transition-none motion-reduce:transform-none'

  const inlineClass = computed(() =>
    cn(INLINE_CLASS, sidebar?.rail === true && 'hidden', attrs.class as string | undefined)
  )
  const drillClass = computed(() => cn(DRILL_CLASS, attrs.class as string | undefined))

  const levelStyle = computed(() =>
    getMenuLevelTransitionStyle(isCurrent.value ? 'enter' : 'leave')
  )

  const anchorEl = shallowRef<globalThis.HTMLElement | null>(null)
  const filterAnchorEl = shallowRef<globalThis.HTMLElement | null>(null)

  const anchor =
    (
      store: typeof anchorEl,
      host: typeof ctx.backHost,
      claim: (el: globalThis.HTMLElement | null) => void
    ) =>
    (el: globalThis.Element | ComponentPublicInstance | null) => {
      const node = el as globalThis.HTMLElement | null
      store.value = node
      if (node === null) {
        if (host.value?.dataset['levelId'] === sub.id) claim(null)
      } else if (isCurrent.value) {
        claim(node)
      }
    }

  const backAnchor = anchor(anchorEl, ctx.backHost, ctx.setBackHost)
  const filterAnchor = anchor(filterAnchorEl, ctx.filterHost, ctx.setFilterHost)

  watch(isCurrent, (current) => {
    if (!current) return
    if (anchorEl.value) ctx.setBackHost(anchorEl.value)
    if (filterAnchorEl.value) ctx.setFilterHost(filterAnchorEl.value)
  })
</script>

<template>
  <Teleport
    v-if="canTeleport"
    :to="ctx.levelHost.value"
  >
    <Transition
      :enter-from-class="enterFromClass"
      :duration="{ enter: MENU_LEVEL_ENTER_MS, leave: 0 }"
    >
      <div
        v-if="isMounted && ready"
        data-slot="sidebar-menu-sub-content"
        v-bind="$attrs"
        :id="sub.contentId"
        role="group"
        :data-testid="testId"
        :data-type="sub.type.value"
        :data-state="isCurrent ? 'open' : 'closed'"
        :data-motion="motion"
        :data-level="sub.level"
        :aria-label="sub.label.value || undefined"
        :aria-hidden="isCurrent ? undefined : 'true'"
        :inert="isCurrent ? undefined : true"
        :class="drillClass"
        :style="levelStyle"
      >
        <div
          :ref="backAnchor"
          :data-level-id="sub.id"
          :data-testid="`${testId}__back-host`"
        />
        <div
          :ref="filterAnchor"
          :data-level-id="sub.id"
          :data-testid="`${testId}__filter-host`"
        />
        <slot />
      </div>
    </Transition>
  </Teleport>
  <Transition
    v-else-if="!isDrill"
    :css="false"
    @enter="collapseHeightOnEnter"
    @leave="collapseHeightOnLeave"
  >
    <ul
      v-if="sub.open.value"
      data-slot="sidebar-menu-sub-content"
      v-bind="$attrs"
      :id="sub.contentId"
      :data-testid="testId"
      :data-type="sub.type.value"
      :data-state="sub.open.value ? 'open' : 'closed'"
      :data-level="sub.level"
      :aria-labelledby="sub.triggerId"
      :class="inlineClass"
    >
      <slot />
    </ul>
  </Transition>
</template>
