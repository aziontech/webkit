<script setup lang="ts">
  import { computed, markRaw, onMounted, provide, ref, useAttrs, useSlots } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import Tooltip from '../../overlay/tooltip/tooltip.vue'
  import ScrollArea from '../scroll-area/scroll-area.vue'
  import { useSidebarKeys } from './composables/use-sidebar-keys'
  import { useSidebarLeave } from './composables/use-sidebar-leave'
  import { SIDEBAR_ICON_RAIL_TOKEN, useSidebarRail } from './composables/use-sidebar-rail'
  import { useSidebarRailMotion } from './composables/use-sidebar-rail-motion'
  import { SidebarInjectionKey } from './injection-key'
  import {
    COLUMN_EXPAND_CLASS,
    COLUMN_EXPAND_INDICATOR_CLASS,
    EXPAND_CLASS,
    EXPAND_HINT_CLASS,
    NAV_CLASS,
    RESIZE_INDICATOR_CLASS,
    sidebarFooterBandClass,
    sidebarFooterRegionClass,
    sidebarFooterSlotClass,
    sidebarHeaderClass,
    sidebarInnerClass,
    sidebarRailClass,
    sidebarScrollClass
  } from './lib/sidebar-classes'

  defineOptions({
    name: 'Sidebar',
    inheritAttrs: false
  })

  /** How a collapsed sidebar leaves the layout: entirely, down to an icon rail, or as a column that narrows to nothing beside a bar its host keeps. */
  export type SidebarCollapsible = 'offcanvas' | 'icon' | 'column'

  export interface SidebarProps {
    /** Accessible name for the navigation landmark. Empty uses the locale catalog (`Sidebar`). */
    ariaLabel?: string
    /** Adds the drag handle on the trailing edge; dragging past the minimum collapses the rail. */
    resizable?: boolean
    /**
     * How the sidebar collapses; true or offcanvas takes it out of the layout, icon keeps an icon
     * rail, both with a collapse trigger. column narrows it to nothing with no trigger of its own:
     * the host toggles it.
     */
    collapsible?: boolean | SidebarCollapsible
    /** Lets Cmd+B or Ctrl+B toggle the collapsed state while the sidebar is collapsible. */
    shortcut?: boolean
    /** Theme container token the sized width is clamped up to, read off the document at runtime. */
    minWidthToken?: string
    /** Theme container token the sized width is clamped down to, read off the document at runtime. */
    maxWidthToken?: string
    /** Accessible name for the collapse trigger. Empty uses the locale catalog (`Collapse sidebar`). */
    collapseAriaLabel?: string
    /** Accessible name for the control and the grab bar that bring a collapsed rail back. Empty uses the locale catalog (`Expand sidebar`). */
    expandAriaLabel?: string
    /** Accessible name for the drag handle separator. Empty uses the locale catalog (`Resize sidebar`). */
    resizeAriaLabel?: string
  }

  const props = withDefaults(defineProps<SidebarProps>(), {
    ariaLabel: '',
    resizable: false,
    collapsible: false,
    shortcut: false,
    minWidthToken: '--container-3xs',
    maxWidthToken: '--container-sm',
    collapseAriaLabel: '',
    expandAriaLabel: '',
    resizeAriaLabel: ''
  })

  /** Whether the rail is in the layout; false collapses it. Use with `v-model:open`. */
  const open = defineModel<boolean>('open', { default: true })

  /** The sized width in px; null until the rail measures itself. Use with `v-model:width`. */
  const width = defineModel<number | null>('width', { default: null })

  defineSlots<{
    default(props: { rail: boolean }): unknown
    header(props: { rail: boolean }): unknown
    /** Pinned content between the navigation and the footer band, such as usage and announcements. */
    secondary(props: { rail: boolean }): unknown
    footer(props: { rail: boolean }): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ sidebar: en.sidebar })
  const labels = computed(() => ({
    root: props.ariaLabel || t('sidebar.label'),
    collapse: props.collapseAriaLabel || t('sidebar.collapse'),
    expand: props.expandAriaLabel || t('sidebar.expand'),
    resize: props.resizeAriaLabel || t('sidebar.resize')
  }))
  const slots = useSlots()

  const collapsed = computed<boolean>({
    get: () => !open.value,
    set: (value) => {
      open.value = !value
    }
  })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'sidebar')

  const collapseMode = computed<SidebarCollapsible | null>(() => {
    if (props.collapsible === 'icon' || props.collapsible === 'column') return props.collapsible
    return props.collapsible ? 'offcanvas' : null
  })

  const iconMode = computed(() => collapseMode.value === 'icon')

  const columnMode = computed(() => collapseMode.value === 'column')

  const trackMode = computed(() => iconMode.value || columnMode.value)

  const hasTrigger = computed(() => collapseMode.value !== null && !columnMode.value)

  const railEnabled = computed(() => props.resizable || collapseMode.value !== null)

  const hydrated = ref(false)
  const settled = ref(false)

  const railApi = useSidebarRail({
    collapsed,
    width,
    minWidthToken: () => props.minWidthToken,
    maxWidthToken: () => props.maxWidthToken,
    enabled: railEnabled,
    collapsedWidthToken: () => (iconMode.value ? SIDEBAR_ICON_RAIL_TOKEN : ''),
    track: trackMode
  })
  const {
    railEl,
    resizing,
    previewing,
    startPreview,
    endPreview,
    valueNow,
    valueMin,
    valueMax,
    startResize,
    nudge,
    measure,
    dir
  } = railApi

  const { leaving, onPanelTransitionend } = useSidebarLeave({
    collapsed,
    resizing,
    enabled: () => collapseMode.value === 'offcanvas',
    settled: () => settled.value
  })

  const {
    rail,
    collapsing,
    entering,
    trackStyle,
    panelStyle,
    expandFromRail,
    onRootTransitionend
  } = useSidebarRailMotion({ ...railApi, iconMode, trackMode, collapsed, settled })

  provide(SidebarInjectionKey, {
    testId: testId.value,
    get collapsible() {
      return collapseMode.value !== null
    },
    get rail() {
      return rail.value
    },
    tooltip: markRaw(Tooltip),
    expand: () => {
      collapsed.value = false
    }
  })

  const handleEl = ref<globalThis.HTMLElement | null>(null)
  const expandHandleEl = ref<globalThis.HTMLElement | null>(null)
  const keyShortcuts = useSidebarKeys(
    handleEl,
    expandHandleEl,
    () => props.shortcut && collapseMode.value !== null,
    collapsed,
    dir,
    nudge,
    expandFromRail
  )

  defineExpose({ measure })

  const isCollapsed = computed(() => collapsed.value && railEnabled.value && !resizing.value)

  const panelState = computed(() => {
    if (!railEnabled.value) return undefined
    return collapsed.value ? 'closed' : 'open'
  })

  const isOut = computed(() => isCollapsed.value && !iconMode.value)

  const settle = () => {
    settled.value = true
  }

  onMounted(() => {
    hydrated.value = true
    const raf = globalThis.requestAnimationFrame
    if (typeof raf === 'function') raf(() => raf(settle))
    else settle()
  })

  const setRailEl = (el: unknown) => (railEl.value = (el as globalThis.HTMLElement | null) ?? null)

  const cssVars = computed(() => {
    if (!railEnabled.value) return {}
    return {
      '--sidebar-width': width.value == null ? undefined : `${width.value}px`,
      '--sidebar-min-width': `var(${props.minWidthToken})`,
      '--sidebar-max-width': `var(${props.maxWidthToken})`,
      '--sidebar-rail-width': iconMode.value
        ? `calc(var(${SIDEBAR_ICON_RAIL_TOKEN}) + 1px)`
        : undefined
    }
  })

  const asideStyle = computed(() => ({ ...cssVars.value, ...trackStyle.value }))

  const rootClass = computed(() =>
    cn(
      'flex h-full min-h-0 w-full min-w-0 flex-col',
      'border-e border-(--border-muted) bg-(--bg-surface)',
      railEnabled.value
        ? sidebarRailClass(
            iconMode.value ? 'icon' : columnMode.value ? 'column' : null,
            props.resizable
          )
        : undefined,
      attrs.class
    )
  )

  const headerRegionClass = computed(() => sidebarHeaderClass(rail.value))

  const innerClass = computed(() => sidebarInnerClass(trackMode.value))

  const footerRegionClass = computed(() => sidebarFooterRegionClass(hasTrigger.value))

  const footerBandClass = () =>
    sidebarFooterBandClass(hasTrigger.value, rail.value, Boolean(slots['footer']))

  const footerSlotClass = () => sidebarFooterSlotClass(hasTrigger.value, rail.value)

  const scrollClass = () => sidebarScrollClass(Boolean(slots['header']))
</script>

<template>
  <nav
    :ref="setRailEl"
    data-slot="sidebar"
    v-bind="$attrs"
    :aria-label="labels.root"
    :class="rootClass"
    :style="asideStyle"
    :data-testid="testId"
    :data-state="isCollapsed ? 'closed' : 'open'"
    :data-rail="rail ? '' : undefined"
    :data-resizing="resizing ? '' : undefined"
    :data-hydrated="hydrated ? '' : undefined"
    :data-settled="settled ? '' : undefined"
    :data-leaving="leaving ? '' : undefined"
    :data-collapsing="collapsing ? '' : undefined"
    :inert="isOut ? true : undefined"
    @transitionend="onRootTransitionend"
  >
    <div
      :class="innerClass"
      :style="panelStyle"
      :data-resizing="resizing ? '' : undefined"
      :data-settled="settled ? '' : undefined"
      :data-state="panelState"
      :data-rail="rail ? '' : undefined"
      :data-collapsing="collapsing ? '' : undefined"
      :data-entering="entering ? '' : undefined"
      :data-testid="`${testId}__panel`"
      @transitionend="onPanelTransitionend"
    >
      <div
        v-if="$slots['header']"
        :class="headerRegionClass"
        :data-testid="`${testId}__header`"
      >
        <slot
          name="header"
          :rail="rail"
        />
      </div>
      <div
        :class="NAV_CLASS"
        :data-testid="`${testId}__nav`"
      >
        <div class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)]">
          <ScrollArea
            tabindex="-1"
            fade
            :data-testid="`${testId}__scroll`"
          >
            <div :class="scrollClass()">
              <slot :rail="rail" />
            </div>
          </ScrollArea>
        </div>
      </div>
      <div
        v-if="$slots['secondary']"
        class="w-full shrink-0 px-(--spacing-xs) pb-(--spacing-md) data-[rail]:pb-(--spacing-xs)"
        :data-rail="rail ? '' : undefined"
        :data-testid="`${testId}__secondary`"
      >
        <slot
          name="secondary"
          :rail="rail"
        />
      </div>
      <div
        v-if="$slots['footer'] || hasTrigger"
        :class="footerRegionClass"
        :data-testid="`${testId}__footer`"
      >
        <div :class="footerBandClass()">
          <div
            v-if="$slots['footer']"
            :class="footerSlotClass()"
          >
            <slot
              name="footer"
              :rail="rail"
            />
          </div>
          <Tooltip
            v-if="hasTrigger"
            :content="rail ? labels.expand : labels.collapse"
            :side="rail ? 'end' : 'top'"
          >
            <IconButton
              :icon="rail ? 'az az-panel-left-open' : 'az az-panel-left-close'"
              :aria-label="rail ? labels.expand : labels.collapse"
              :aria-keyshortcuts="keyShortcuts"
              variant="outline"
              :size="rail ? 'medium' : 'small'"
              :data-testid="`${testId}__${rail ? 'expand' : 'collapse'}`"
              @click="collapsed = !rail"
            />
          </Tooltip>
        </div>
      </div>
    </div>

    <div
      v-if="resizable"
      role="separator"
      aria-orientation="vertical"
      :aria-label="labels.resize"
      tabindex="0"
      :aria-valuenow="valueNow"
      :aria-valuemin="valueMin"
      :aria-valuemax="valueMax"
      :data-resizing="resizing ? '' : undefined"
      :data-preview="previewing ? '' : undefined"
      ref="handleEl"
      :data-testid="`${testId}__handle`"
      class="group absolute inset-y-0 end-0 z-10 w-(--spacing-xs) cursor-col-resize touch-none outline-none focus-ring-inset"
      @pointerdown="startResize"
    >
      <span :class="RESIZE_INDICATOR_CLASS" />
    </div>
  </nav>

  <div
    v-if="columnMode && resizable && (collapsed || resizing)"
    v-show="collapsed"
    ref="expandHandleEl"
    role="separator"
    aria-orientation="vertical"
    :aria-label="t('sidebar.expandByDragging', { label: labels.expand })"
    tabindex="0"
    :aria-valuenow="valueNow"
    :aria-valuemin="valueMin"
    :aria-valuemax="valueMax"
    :data-testid="`${testId}__expand-handle`"
    :class="COLUMN_EXPAND_CLASS"
    @pointerdown="startResize"
  >
    <span
      v-if="!resizing"
      :class="COLUMN_EXPAND_INDICATOR_CLASS"
    />
  </div>

  <Transition
    enter-active-class="animate-fade-in motion-reduce:animate-none"
    leave-active-class="animate-fade-out motion-reduce:animate-none"
  >
    <nav
      v-if="collapseMode === 'offcanvas' && collapsed"
      :aria-label="labels.root"
      :data-resizing="resizing ? '' : undefined"
      :data-preview="previewing ? '' : undefined"
      :data-testid="`${testId}__expand-zone`"
      :class="EXPAND_CLASS"
      @pointerenter="startPreview"
      @pointerleave="endPreview"
      @focusin="startPreview"
      @focusout="endPreview"
    >
      <div
        v-if="resizable"
        role="separator"
        aria-orientation="vertical"
        ref="expandHandleEl"
        :aria-label="t('sidebar.expandByDragging', { label: labels.expand })"
        tabindex="0"
        :aria-valuenow="valueNow"
        :aria-valuemin="valueMin"
        :aria-valuemax="valueMax"
        class="absolute inset-y-0 start-0 w-full cursor-col-resize touch-none outline-none focus-ring-inset"
        @pointerdown="startResize"
      />

      <div :class="EXPAND_HINT_CLASS">
        <Tooltip
          :content="labels.expand"
          side="end"
        >
          <IconButton
            icon="az az-panel-left-open"
            :aria-label="labels.expand"
            variant="outline"
            size="medium"
            :data-testid="`${testId}__expand`"
            @click="collapsed = false"
          />
        </Tooltip>
      </div>
    </nav>
  </Transition>
</template>
