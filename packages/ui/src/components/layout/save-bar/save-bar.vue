<script setup lang="ts">
  import { computed, nextTick, onScopeDispose, ref, useAttrs, watch } from 'vue'

  import { useScrollClearance } from '../../../composables/use-scroll-clearance'
  import { useShortcuts } from '../../../composables/use-shortcuts'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { useStatusAnnouncement } from './composables/use-status-announcement'

  defineOptions({
    name: 'SaveBar',
    inheritAttrs: false
  })

  /**
   * `floating` overlays the bottom of the scroll region without moving the content, `docked` takes
   * its own row at the bottom, `plain` closes a form column with its actions on the right, `fade`
   * closes a wizard step with no border, the content fading into the canvas above it, `centered`
   * floats the actions as a raised card centred over the bottom of a create page.
   */
  export type SaveBarVariant = 'floating' | 'docked' | 'plain' | 'fade' | 'centered'
  /** Width the content of the bar keeps: the full region, or the page's form, focused or single-column form column. */
  export type SaveBarColumn = 'full' | 'form' | 'focused' | 'form-single'

  export interface SaveBarProps {
    /** How the bar sits at the bottom of its scroll region. */
    variant?: SaveBarVariant
    /** Lines the content of the bar up with the page column above it; plain and fade keep the form column unless set to form-single. */
    column?: SaveBarColumn
    /** Keys that emit save while the bar is shown, in the useShortcuts syntax, such as meta+s; empty binds no key. */
    shortcut?: string
  }

  const props = withDefaults(defineProps<SaveBarProps>(), {
    variant: 'floating',
    column: 'full',
    shortcut: ''
  })

  const emit = defineEmits<{
    /** The shortcut keys were pressed while the bar is shown; the browser's own save is prevented. */
    save: [event: KeyboardEvent]
  }>()

  defineSlots<{
    /** The status sentence on the left, such as You have unsaved changes. */
    default(): unknown
    /** Replaces the leading region (icon and sentence) with custom content, such as a status. */
    leading(): unknown
    /** Discard or Cancel, then Save, on the right. */
    actions(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ saveBar: en.saveBar })

  const rootEl = ref<HTMLElement | null>(null)
  const shellEl = ref<HTMLElement | null>(null)
  const reserved = ref(0)
  useScrollClearance(shellEl)
  let observer: ResizeObserver | null = null
  let contentObserver: ResizeObserver | null = null
  let measured = -1
  let reserveRun = 0

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'save-bar')

  useShortcuts({
    keys: () => props.shortcut,
    label: () => t('saveBar.saveShortcut'),
    when: () => props.shortcut !== '',
    element: rootEl,
    handler: (event) => emit('save', event)
  })

  const rootStyle = computed(() => (reserved.value ? { height: `${reserved.value}px` } : undefined))

  function publish(height: number, floating: boolean) {
    const documentRoot = globalThis.document?.documentElement
    if (!documentRoot) return
    if (height) {
      if (floating) documentRoot.style.setProperty('--save-bar-inset', `${height}px`)
      documentRoot.style.setProperty('--save-bar-height', `${height}px`)
    } else {
      documentRoot.style.removeProperty('--save-bar-inset')
      documentRoot.style.removeProperty('--save-bar-height')
    }
  }

  function scrolls(node: Element) {
    const overflow = getComputedStyle(node).overflowY
    return overflow === 'auto' || overflow === 'scroll'
  }

  function scrollContainer(element: Element) {
    let node = element.parentElement
    while (node && node !== globalThis.document?.body) {
      if (scrolls(node)) return node
      node = node.parentElement
    }
    return globalThis.document?.scrollingElement ?? null
  }

  function reachableScroll() {
    const element = rootEl.value
    if (!element) return 0
    let total = 0
    const container = scrollContainer(element)
    if (container) total += container.scrollHeight - container.clientHeight
    for (const sibling of Array.from(element.parentElement?.children ?? [])) {
      if (sibling !== element && scrolls(sibling))
        total += sibling.scrollHeight - sibling.clientHeight
    }
    return total
  }

  async function reserve(height: number) {
    const run = ++reserveRun
    if (reserved.value) {
      reserved.value = 0
      await nextTick()
    }
    if (!height || run !== reserveRun) return
    const before = reachableScroll()
    reserved.value = height
    await nextTick()
    if (run === reserveRun && reachableScroll() <= before) reserved.value = 0
  }

  async function measure(element: HTMLElement | null, floating: boolean) {
    const height = element ? element.offsetHeight : 0
    if (height === measured) return
    measured = height
    publish(height, floating)
    if (floating) await reserve(height)
  }

  function onContentResize() {
    if (measured > 0 && !reserved.value) void reserve(measured)
  }

  function watchContent() {
    const element = rootEl.value
    const container = element && scrollContainer(element)
    if (!element || !container) return
    const documentRoot = globalThis.document?.documentElement
    const targets = new Set<Element>([container, ...Array.from(container.children)])
    if (container === documentRoot && globalThis.document?.body)
      targets.add(globalThis.document.body)
    if (element.parentElement) targets.add(element.parentElement)
    targets.delete(element)
    contentObserver = new ResizeObserver(onContentResize)
    for (const target of targets) contentObserver.observe(target)
  }

  function release() {
    reserveRun += 1
    observer?.disconnect()
    observer = null
    contentObserver?.disconnect()
    contentObserver = null
    measured = -1
    reserved.value = 0
    publish(0, false)
  }

  watch(
    [shellEl, () => props.variant],
    ([element, variant]) => {
      release()
      if (!element || typeof ResizeObserver === 'undefined') return
      const floating = variant === 'floating'
      observer = new ResizeObserver(() => measure(element, floating))
      observer.observe(element)
      if (floating) watchContent()
      measure(element, floating)
    },
    { flush: 'post' }
  )

  onScopeDispose(release)

  useStatusAnnouncement(rootEl, () => `[data-testid="${testId.value}__message"]`, {
    speakOnMount: () => props.variant !== 'plain' && props.variant !== 'fade'
  })

  const ROOT_CLASS =
    'group/save-bar @container/save-bar sticky bottom-0 z-10 shrink-0 transition-none ' +
    'data-[variant=floating]:h-0 data-[variant=plain]:border-t-(length:--border-width-default) data-[variant=plain]:border-(--border-muted) data-[variant=plain]:bg-(--bg-surface) ' +
    'data-[variant=fade]:bg-linear-to-b data-[variant=fade]:from-transparent data-[variant=fade]:to-(--bg-canvas) data-[variant=centered]:pointer-events-none'

  const SHELL_CLASS =
    'group-data-[variant=docked]/save-bar:border-t group-data-[variant=docked]/save-bar:border-(--border-default) group-data-[variant=docked]/save-bar:bg-(--bg-canvas) ' +
    'group-data-[variant=docked]/save-bar:@xl/save-bar:h-(--height-bar-lg) group-data-[variant=floating]/save-bar:absolute group-data-[variant=floating]/save-bar:inset-x-0 ' +
    'group-data-[variant=floating]/save-bar:bottom-0 group-data-[variant=floating]/save-bar:border-t group-data-[variant=floating]/save-bar:border-(--border-default) ' +
    'group-data-[variant=floating]/save-bar:bg-(--bg-canvas) group-data-[variant=floating]/save-bar:@xl/save-bar:h-(--height-bar-lg)'

  const CENTERED_CLASS =
    'flex justify-center px-(--spacing-md) pt-(--spacing-xl) pb-[max(var(--spacing-lg),env(safe-area-inset-bottom))] ' +
    '@max-md/save-bar:pointer-events-auto @max-md/save-bar:border-t @max-md/save-bar:border-(--border-default) @max-md/save-bar:bg-(--bg-canvas) ' +
    '@max-md/save-bar:pt-(--spacing-sm) @max-md/save-bar:pb-[max(var(--spacing-sm),env(safe-area-inset-bottom))]'

  const CARD_CLASS =
    'pointer-events-auto flex max-w-full min-w-0 items-center gap-(--spacing-md) rounded-(--shape-card) border border-(--border-default) ' +
    'bg-(--bg-surface-raised) bar-md px-(--spacing-xs) [--bar-content:calc(var(--height-control-md)+var(--border-width-default))] ' +
    'shadow-(--shadow-lg) @max-md/save-bar:w-full @max-md/save-bar:rounded-none @max-md/save-bar:border-0 @max-md/save-bar:bg-transparent @max-md/save-bar:p-0 ' +
    '@max-md/save-bar:shadow-none'

  const PLAIN_CLASS =
    'layout-column-form data-[column=form-single]:layout-column-form-single layout-boundary-inline flex items-center justify-end ' +
    'bar-lg gap-(--spacing-sm) @max-md/save-bar:flex-col @max-md/save-bar:items-stretch'
  const BAR_CLASS =
    'layout-boundary-inline flex min-w-0 flex-col gap-(--spacing-sm) pt-(--spacing-sm) pb-[max(var(--spacing-sm),env(safe-area-inset-bottom))] ' +
    'data-[column=form]:layout-column-form data-[column=focused]:layout-column-focused data-[column=form-single]:layout-column-form-single ' +
    '@xl/save-bar:h-full @xl/save-bar:flex-row @xl/save-bar:flex-wrap @xl/save-bar:items-center @xl/save-bar:justify-between @xl/save-bar:gap-x-(--spacing-xl) @xl/save-bar:py-0'
</script>

<template>
  <footer
    ref="rootEl"
    data-slot="save-bar"
    v-bind="$attrs"
    :data-testid="testId"
    :data-variant="variant"
    :style="rootStyle"
    :class="ROOT_CLASS"
  >
    <div
      ref="shellEl"
      :class="SHELL_CLASS"
    >
      <div
        v-if="variant === 'plain'"
        :data-column="column"
        :class="PLAIN_CLASS"
      >
        <div
          v-if="$slots['leading'] || $slots['default']"
          :data-testid="`${testId}__message`"
          class="me-auto flex min-w-0 items-start gap-(--spacing-xs) @max-md/save-bar:me-0"
        >
          <slot name="leading">
            <i
              class="az az-circle-info mt-0.5 shrink-0 text-body-sm text-(--text-muted)"
              aria-hidden="true"
            />
            <p class="min-w-0 text-body-sm text-(--text-default)">
              <slot />
            </p>
          </slot>
        </div>
        <div
          :data-testid="`${testId}__actions`"
          class="flex items-center gap-(--spacing-sm) @max-md/save-bar:flex-col @max-md/save-bar:items-stretch @max-md/save-bar:gap-(--spacing-xs)"
        >
          <slot name="actions" />
        </div>
      </div>
      <div
        v-else-if="variant === 'centered'"
        :class="CENTERED_CLASS"
      >
        <div
          :data-testid="`${testId}__card`"
          :class="CARD_CLASS"
        >
          <div
            v-if="$slots['leading'] || $slots['default']"
            :data-testid="`${testId}__message`"
            class="flex min-w-0 items-center gap-(--spacing-xs) ps-(--spacing-xs) @max-md/save-bar:ps-0 text-body-sm text-(--text-default)"
          >
            <slot name="leading"><slot /></slot>
          </div>
          <div
            :data-testid="`${testId}__actions`"
            class="flex shrink-0 items-center gap-(--spacing-sm) @max-md/save-bar:ms-auto"
          >
            <slot name="actions" />
          </div>
        </div>
      </div>
      <div
        v-else-if="variant === 'fade'"
        :data-column="column"
        class="layout-column-form data-[column=form-single]:layout-column-form-single layout-boundary-inline flex items-center justify-end gap-(--spacing-sm) pt-(--spacing-xl) pb-(--spacing-lg)"
      >
        <div
          v-if="$slots['leading'] || $slots['default']"
          :data-testid="`${testId}__message`"
          class="me-auto flex min-w-0 items-center gap-(--spacing-xs)"
        >
          <slot name="leading">
            <i
              class="az az-circle-info shrink-0 text-body-sm text-(--text-muted)"
              aria-hidden="true"
            />
            <p class="min-w-0 text-body-sm text-(--text-default)">
              <slot />
            </p>
          </slot>
        </div>
        <div
          :data-testid="`${testId}__actions`"
          class="flex items-center gap-(--spacing-sm)"
        >
          <slot name="actions" />
        </div>
      </div>
      <div
        v-else
        :data-column="column"
        :class="BAR_CLASS"
      >
        <div
          v-if="$slots['leading'] || $slots['default']"
          :data-testid="`${testId}__message`"
          class="flex min-w-0 items-start gap-(--spacing-xs)"
        >
          <slot name="leading">
            <i
              class="az az-circle-info mt-0.5 shrink-0 text-body-sm text-(--text-muted)"
              aria-hidden="true"
            />
            <p class="min-w-0 text-body-sm text-(--text-default)">
              <slot />
            </p>
          </slot>
        </div>
        <div
          :data-testid="`${testId}__actions`"
          class="flex flex-col gap-(--spacing-xs) @xl/save-bar:ms-auto @xl/save-bar:shrink-0 @xl/save-bar:flex-row @xl/save-bar:items-center @xl/save-bar:gap-(--spacing-sm)"
        >
          <slot name="actions" />
        </div>
      </div>
    </div>
  </footer>
</template>
