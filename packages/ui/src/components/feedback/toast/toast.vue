<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    useAttrs,
    watch
  } from 'vue'

  import { useDirection } from '../../../composables/use-direction'
  import { useTeleportReady } from '../../../composables/use-teleport-ready'
  import { usePortalLocale } from '../../../composables/use-translate'
  import Progress from '../progress/progress.vue'
  import { useToastHolds } from './composables/use-toast-holds'
  import { useToastRegions } from './composables/use-toast-regions'
  import {
    registerToaster,
    type ToastEntry,
    type ToastPosition,
    useToastStore
  } from './composables/use-toast-store'
  import { ToastInjectionKey } from './injection-key'
  import { announceToasts } from './lib/toast-announcements'
  import { actionsOf, percentLabel, progressOf } from './lib/toast-entry'
  import {
    ITEM_CLASS,
    REGION_CLASS,
    shownCount,
    toastItemStyle,
    type ToastRegion,
    toastRegions,
    toastRegionStyle,
    type ToastView
  } from './lib/toast-layout'
  import { toastSnapshot } from './lib/toast-snapshot'
  import { TOAST_UNMOUNT_MS } from './presets/transitions'
  import ToastAction from './toast-action/toast-action.vue'
  import ToastClose from './toast-close/toast-close.vue'
  import ToastDescription from './toast-description/toast-description.vue'
  import ToastItem from './toast-item/toast-item.vue'
  import ToastTitle from './toast-title/toast-title.vue'

  defineOptions({
    name: 'Toast',
    inheritAttrs: false
  })

  export type { ToastPosition }

  export interface ToastProps {
    /** Default corner (or edge-center) toasts anchor to; `start` and `end` follow the reading direction, and a per-toast `position` overrides it. */
    position?: ToastPosition
    /** Default auto-dismiss time in ms each toast inherits; a per-toast `duration` overrides it, and `0` keeps the toast until dismissed. */
    duration?: number
    /** Maximum simultaneously visible toasts per position before the rest queue behind. */
    max?: number
    /** Keep the stack permanently expanded (otherwise it expands on hover or focus). */
    expand?: boolean
    /** Show an always-visible close control on every toast; a per-toast `closable` option overrides it. */
    closable?: boolean
  }

  const props = withDefaults(defineProps<ToastProps>(), {
    position: 'bottom-end',
    duration: 4000,
    max: 3,
    expand: false,
    closable: false
  })

  defineSlots<{
    default(props: { toast: ToastEntry; dismiss: () => void }): unknown
  }>()

  const store = useToastStore()
  provide(ToastInjectionKey, store)

  const portalLocale = usePortalLocale()
  const documentDirection = useDirection(() =>
    typeof document === 'undefined' ? null : document.body
  )
  const direction = computed(() => portalLocale.value.dir ?? documentDirection.value)

  const toasterReg = registerToaster()
  const isActive = computed(() => toasterReg.isActive())

  watch(
    () => (isActive.value ? props.duration : null),
    (ms) => {
      if (ms !== null) store.setDefaultDuration(ms)
    },
    { immediate: true }
  )

  const attrs = useAttrs()
  const testId = computed(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'toast'
  )
  const regionAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'data-testid'))
  )

  const percentOf = (entry: ToastEntry) => percentLabel(entry, portalLocale.value.lang)

  const visibleCount = computed(() => Math.max(1, props.max))

  const items = ref<ToastView[]>([])

  const politeText = ref('')
  const assertiveText = ref('')
  const spoken = new Map<string, string>()

  const removalTimers = new Map<string, ReturnType<typeof setTimeout>>()

  const cardEls = new Map<string, HTMLElement>()
  const heights = ref<Record<string, number>>({})

  let cardObserver: globalThis.ResizeObserver | null = null
  const setCardEl = (id: string, el: unknown) => {
    const previous = cardEls.get(id)
    if (previous && previous !== el) cardObserver?.unobserve(previous)
    if (!(el instanceof HTMLElement)) return void cardEls.delete(id)
    cardEls.set(id, el)
    cardObserver?.observe(el)
  }

  const measure = () => {
    const nextHeights: Record<string, number> = {}
    let changed = false
    cardEls.forEach((el, id) => {
      const h = el.offsetHeight
      nextHeights[id] = h
      if (heights.value[id] !== h) changed = true
    })
    if (Object.keys(nextHeights).length !== Object.keys(heights.value).length) changed = true
    if (changed) heights.value = nextHeights
  }

  const regions = computed(() => toastRegions(items.value, props.position))

  const holds = useToastHolds(store)

  const { setRegionEl, regionLabel, keepFocus } = useToastRegions(
    store,
    regions,
    isActive,
    holds.onEnter,
    holds.onLeave,
    holds.onFocusin,
    holds.onFocusout
  )

  watch(
    () => store.toasts.map(toastSnapshot),
    (next) => {
      keepFocus()
      announceToasts(next, spoken, politeText, assertiveText)
      const nextIds = new Set(next.map((t) => t.id))
      next.forEach((entry) => {
        const item = items.value.find((i) => i.entry.id === entry.id)
        if (item) {
          clearTimeout(removalTimers.get(entry.id))
          removalTimers.delete(entry.id)
          item.entry = entry
          item.removing = false
        } else {
          const id = entry.id
          items.value = [{ entry: entry, mounted: false, removing: false }, ...items.value]
          nextTick(() => {
            const fresh = items.value.find((i) => i.entry.id === id)
            if (fresh) fresh.mounted = true
            measure()
          })
        }
      })
      items.value.forEach((item) => {
        if (!nextIds.has(item.entry.id) && !item.removing) {
          item.removing = true
          const id = item.entry.id
          removalTimers.set(
            id,
            setTimeout(() => {
              items.value = items.value.filter((i) => i.entry.id !== id)
              removalTimers.delete(id)
              nextTick(() => {
                measure()
                holds.releaseStale(regions.value)
              })
            }, TOAST_UNMOUNT_MS)
          )
        }
      })
      nextTick(measure)
    },
    { deep: true, immediate: true }
  )

  onMounted(() => {
    toasterReg.activate()
    if (typeof globalThis.ResizeObserver === 'function')
      cardObserver = new globalThis.ResizeObserver(() => measure())
    cardEls.forEach((el) => cardObserver?.observe(el))
    nextTick(measure)
  })
  onBeforeUnmount(() => {
    toasterReg.release()
    cardObserver?.disconnect()
    removalTimers.forEach((t) => clearTimeout(t))
  })

  const isExpanded = (region: ToastRegion) =>
    props.expand || (holds.isHeld(region.position) && region.live.length > 1)

  const visibleIn = (region: ToastRegion) =>
    shownCount(region, visibleCount.value, holds.focusedId.value)

  const isInert = (region: ToastRegion, item: ToastView) =>
    item.removing || region.live.indexOf(item) >= visibleIn(region)

  const regionStyle = (region: ToastRegion) =>
    toastRegionStyle(
      region,
      heights.value,
      visibleIn(region),
      isExpanded(region),
      direction.value === 'rtl'
    )

  const toastStyle = (region: ToastRegion, item: ToastView, indexInAll: number) =>
    toastItemStyle(region, item, indexInAll, heights.value, visibleIn(region), isExpanded(region))

  const teleportReady = useTeleportReady()
</script>

<template>
  <Teleport
    to="body"
    :disabled="!teleportReady"
  >
    <template v-if="isActive">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        :data-testid="`${testId}__live-polite`"
        :lang="portalLocale.lang"
        class="sr-only"
      >
        {{ politeText }}
      </div>
      <div
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        :data-testid="`${testId}__live-assertive`"
        :lang="portalLocale.lang"
        class="sr-only"
      >
        {{ assertiveText }}
      </div>
      <div
        v-for="(region, regionIndex) in regions"
        :key="region.position"
        v-bind="regionIndex === 0 ? regionAttrs : undefined"
        :dir="portalLocale.dir"
        :lang="portalLocale.lang"
        :data-testid="`${testId}__${region.position}`"
        :data-position="region.position"
        :data-state="isExpanded(region) ? 'open' : 'closed'"
        data-toast-region
        data-slot="toast"
        :role="region.all.length ? 'region' : undefined"
        :aria-label="region.all.length ? regionLabel : undefined"
        :ref="(el) => setRegionEl(region.position, el)"
        :style="regionStyle(region)"
        :class="REGION_CLASS"
      >
        <div
          v-for="(item, indexInAll) in region.all"
          :key="item.entry.id"
          :data-toast-id="item.entry.id"
          :data-front="region.live.indexOf(item) === 0 || null"
          :data-severity="item.entry.severity"
          :data-removing="item.removing || null"
          :inert="isInert(region, item) || undefined"
          :tabindex="region.live.indexOf(item) === 0 ? -1 : undefined"
          :style="toastStyle(region, item, indexInAll)"
          :class="ITEM_CLASS"
        >
          <div :ref="(el) => setCardEl(item.entry.id, el)">
            <slot
              :toast="item.entry"
              :dismiss="() => store.dismiss(item.entry.id)"
            >
              <ToastItem
                :severity="item.entry.severity"
                :loading="item.entry.loading"
              >
                <ToastTitle>{{ item.entry.message }}</ToastTitle>
                <ToastDescription v-if="item.entry.description">{{
                  item.entry.description
                }}</ToastDescription>
                <div
                  v-if="item.entry.progress !== undefined"
                  :data-testid="`${testId}__progress`"
                  class="flex items-center gap-(--spacing-xs) pt-(--spacing-2xs)"
                >
                  <Progress
                    :value="progressOf(item.entry)"
                    :aria-label="item.entry.message"
                    variant="rounded"
                    class="min-w-0 flex-1"
                  />
                  <span
                    aria-hidden="true"
                    class="shrink-0 text-body-xs text-(--text-muted) tabular-nums"
                    >{{ percentOf(item.entry) }}</span
                  >
                </div>
                <div
                  v-if="actionsOf(item.entry).length"
                  :data-testid="`${testId}__actions`"
                  class="-ms-(--spacing-xs) -mb-(--spacing-2xs) flex flex-wrap items-center gap-(--spacing-2xs) pt-(--spacing-2xs)"
                >
                  <ToastAction
                    v-for="(entryAction, actionIndex) in actionsOf(item.entry)"
                    :key="actionIndex"
                    :label="entryAction.label"
                    @click="(event) => entryAction.onClick(event)"
                  />
                </div>
                <template
                  v-if="item.entry.closable ?? closable"
                  #trailing
                >
                  <ToastClose @click="() => store.dismiss(item.entry.id)" />
                </template>
              </ToastItem>
            </slot>
          </div>
        </div>
      </div>
    </template>
  </Teleport>
</template>
