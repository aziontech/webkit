<script setup lang="ts">
  import {
    computed,
    inject,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    ref,
    useAttrs,
    useId
  } from 'vue'

  import Kbd, { type KbdKeyName } from '../../../content/kbd/kbd.vue'
  import { matchCommand, splitByRanges } from '../command-match'
  import { useCommandContext } from '../composables/use-command-context'
  import {
    CommandGroupInjectionKey,
    type CommandItemValue,
    CommandPageInjectionKey
  } from '../injection-key'

  defineOptions({
    name: 'CommandItem',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
    leading(): unknown
    trailing(): unknown
  }>()

  export interface CommandItemProps {
    /** Identifier emitted on the root `select` event when this item is activated. */
    value: CommandItemValue
    /** Disables interaction; the item is skipped by roving navigation and never activates. */
    disabled?: boolean
    /** Why the item is disabled: it stays reachable by arrow keys, still never activates, and carries the reason as its description. */
    disabledReason?: string
    /** Supporting text at the end of the row, cut to one line and hidden on a phone. Not searched. */
    description?: string
    /** Extra search terms matched as substrings of the query; never shown. */
    keywords?: string[]
    /** Name of a Command.Page this item opens instead of selecting. */
    page?: string
    /** A `'+'`-delimited shortcut hint (e.g. `'meta+d'`) rendered on the right via `Kbd`. Display only. */
    shortcut?: string
  }

  const props = withDefaults(defineProps<CommandItemProps>(), {
    disabled: false,
    disabledReason: '',
    description: '',
    keywords: () => [],
    page: '',
    shortcut: ''
  })

  const attrs = useAttrs()
  const ctx = useCommandContext()
  const groupId = inject(CommandGroupInjectionKey, null)
  const itemPage = inject(CommandPageInjectionKey, '')

  const itemId = useId()
  const rootEl = ref<HTMLElement | null>(null)
  const labelEl = ref<HTMLElement | null>(null)
  const itemText = ref(String(props.value))
  const plainLabel = ref<string | null>(null)
  const reasonId = useId()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'command-item')

  const match = computed(() =>
    matchCommand(ctx.query.value, itemText.value, [String(props.value), ...props.keywords])
  )

  const matched = computed(() => ctx.page.value === itemPage && match.value.score > 0)

  const hint = computed(() => ctx.ranking.value && matched.value && match.value.ranges.length === 0)

  const isVisible = computed(() => matched.value && !ctx.isCapped(itemId))

  const order = computed(() => (ctx.ranking.value ? Math.round((1 - match.value.score) * 1000) : 0))

  const labelParts = computed(() => {
    const label = plainLabel.value
    if (!ctx.ranking.value || !label || !isVisible.value || !ctx.inView(itemId)) return null
    const { ranges } = match.value
    return ranges.length ? splitByRanges(label, ranges) : null
  })

  function readLabel() {
    const el = labelEl.value
    if (!el || labelParts.value) return
    const text = el.textContent?.trim() ?? ''
    itemText.value = text || String(props.value)
    plainLabel.value = text && el.children.length === 0 ? text : null
  }

  const skipped = computed(() => props.disabled && !props.disabledReason)
  const reason = computed(() => (props.disabled ? props.disabledReason : ''))

  const active = computed(() => ctx.activeValue.value === props.value)

  const NAMED_KEYS: Record<string, KbdKeyName> = {
    esc: 'escape',
    escape: 'escape',
    enter: 'enter',
    return: 'enter',
    space: 'space',
    tab: 'tab',
    backspace: 'backspace',
    delete: 'delete',
    del: 'delete',
    up: 'arrowUp',
    down: 'arrowDown',
    left: 'arrowLeft',
    right: 'arrowRight'
  }
  const shortcutHint = computed(() => {
    const tokens = props.shortcut
      .toLowerCase()
      .split('+')
      .map((token) => token.trim())
      .filter(Boolean)
    if (!tokens.length) return null
    const last = tokens.at(-1) ?? ''
    const modifiers = tokens.slice(0, -1)
    const keyName: KbdKeyName | undefined = NAMED_KEYS[last]
    return {
      keyName,
      key: keyName ? '' : last.toUpperCase(),
      meta: modifiers.includes('meta'),
      ctrl: modifiers.includes('ctrl'),
      shift: modifiers.includes('shift'),
      alt: modifiers.includes('alt')
    }
  })

  function activate(event: globalThis.MouseEvent | globalThis.KeyboardEvent) {
    if (props.disabled) return
    if (props.page) ctx.pushPage(props.page)
    else ctx.select(event, props.value)
  }

  let unregister: (() => void) | null = null
  let unobserve: (() => void) | null = null

  onMounted(() => {
    readLabel()
    if (rootEl.value) unobserve = ctx.observeView(itemId, rootEl.value)
    unregister = ctx.registerItem({
      value: props.value,
      id: itemId,
      groupId,
      disabled: skipped,
      isVisible,
      matched,
      hint,
      order,
      el: rootEl,
      activate
    })
  })

  onUpdated(readLabel)

  onBeforeUnmount(() => {
    unobserve?.()
    unregister?.()
  })

  const ROOT_CLASS =
    'flex min-h-8 pointer-coarse:min-h-11 items-center gap-(--spacing-xs) rounded-(--shape-button) border-y border-transparent bg-clip-padding ' +
    'forced-colors:border-y-0 px-(--spacing-sm) py-(--spacing-2xs) text-label-sm text-(--text-default) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none ' +
    'data-[active]:bg-(--bg-selected) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled)'
</script>

<template>
  <div
    ref="rootEl"
    v-show="isVisible"
    :id="itemId"
    v-bind="attrs"
    role="option"
    tabindex="-1"
    :aria-selected="active"
    :aria-disabled="disabled || undefined"
    :aria-describedby="reason ? reasonId : undefined"
    :title="reason || undefined"
    :data-testid="testId"
    data-slot="command-item"
    :data-active="active || undefined"
    :data-disabled="disabled || undefined"
    :style="ctx.ranking.value ? { order } : undefined"
    :class="ROOT_CLASS"
    @click="!disabled && activate($event)"
    @keydown.enter.prevent="!disabled && activate($event)"
    @keydown.space.prevent="!disabled && activate($event)"
    @pointermove="!active && ctx.setActive(skipped ? null : value)"
    @focus="!skipped && ctx.setActive(value)"
  >
    <span
      v-if="$slots['leading']"
      :data-testid="`${testId}__leading`"
      class="flex size-4 shrink-0 items-center justify-center overflow-hidden"
    >
      <slot name="leading" />
    </span>

    <span
      ref="labelEl"
      class="flex-1 truncate text-start"
    >
      <template v-if="labelParts">
        <template
          v-for="(part, index) in labelParts"
          :key="index"
        >
          <mark
            v-if="part.match"
            :data-testid="`${testId}__match`"
            class="bg-transparent text-(--text-default) underline underline-offset-2"
            >{{ part.text }}</mark
          >
          <template v-else>{{ part.text }}</template>
        </template>
      </template>
      <slot v-else />
    </span>
    <span
      v-if="reason"
      :id="reasonId"
      :data-testid="`${testId}__reason`"
      hidden
      >{{ reason }}</span
    >

    <span
      v-if="description"
      :data-testid="`${testId}__description`"
      class="hidden max-w-56 shrink-0 truncate text-body-xs text-(--text-muted) sm:block md:max-w-80"
      >{{ description }}</span
    >

    <Kbd
      v-if="shortcutHint"
      :meta="shortcutHint.meta"
      :ctrl="shortcutHint.ctrl"
      :shift="shortcutHint.shift"
      :alt="shortcutHint.alt"
      :key-name="shortcutHint.keyName"
      size="small"
      class="pointer-coarse:hidden!"
      >{{ shortcutHint.key }}</Kbd
    >
    <span
      v-else-if="$slots['trailing']"
      class="flex shrink-0 items-center"
    >
      <slot name="trailing" />
    </span>
    <i
      v-else-if="page"
      :data-testid="`${testId}__page`"
      class="az az-chevron-right shrink-0 text-label-sm text-(--text-muted) rtl:-scale-x-100"
      aria-hidden="true"
    />
  </div>
</template>
