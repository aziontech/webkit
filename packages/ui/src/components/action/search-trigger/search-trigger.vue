<script setup lang="ts">
  import { defaultWindow, useEventListener, useResizeObserver } from '@vueuse/core'
  import { computed, type FunctionalComponent, ref, useAttrs } from 'vue'

  import { useShortcutsEnabled } from '../../../composables/use-shortcuts/use-shortcuts-enabled'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Kbd from '../../content/kbd/kbd.vue'
  import { isShortcutClaimed } from '../../overlay/command/shortcut-registry'
  import Tooltip from '../../overlay/tooltip/tooltip.vue'

  defineOptions({ name: 'SearchTrigger', inheritAttrs: false })

  export interface SearchTriggerProps {
    /** Visible muted text and accessible name; empty uses the catalog's `Search`. */
    label?: string
    /**
     * Key that opens search with ⌘ or Ctrl: drawn in the keycap, announced through `aria-keyshortcuts` and
     * bound on the window unless a mounted `Command` already listens for it; empty removes all three.
     */
    shortcut?: string
    /**
     * Folds to the magnifier alone while the nearest container is narrower than 47rem (752px, the
     * `--container-2xl` token); the label stays the accessible name and shows as a tooltip on hover and
     * focus.
     */
    collapsible?: boolean
    /** Disables the button and its shortcut; `open` is not emitted. */
    disabled?: boolean
    /** Why search is unavailable. While `disabled`, the button stays focusable and carries this text as its title. */
    disabledReason?: string
  }

  const props = withDefaults(defineProps<SearchTriggerProps>(), {
    label: '',
    shortcut: 'K',
    collapsible: false,
    disabled: false,
    disabledReason: ''
  })

  const emit = defineEmits<{
    open: [event: MouseEvent | KeyboardEvent]
  }>()

  const attrs = useAttrs()

  const { t } = useTranslate({ searchTrigger: en.searchTrigger })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'search-trigger')

  const resolvedLabel = computed(() => props.label || t('searchTrigger.label'))

  const reasoned = computed(() => props.disabled && !!props.disabledReason)

  const buttonEl = ref<HTMLButtonElement | null>(null)
  const labelEl = ref<HTMLElement | null>(null)
  const folded = ref(true)

  useResizeObserver(buttonEl, () => {
    folded.value = (labelEl.value?.getClientRects().length ?? 0) === 0
  })

  const iconOnly = computed(() => props.collapsible && folded.value)

  const Bare: FunctionalComponent = (_, { slots }) => slots['default']?.()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const keyShortcuts = computed(() => {
    const key = props.shortcut.trim().toUpperCase()
    return key && shortcutsEnabled.value ? `Meta+${key} Control+${key}` : undefined
  })

  function onClick(event: MouseEvent) {
    if (props.disabled) return
    emit('open', event)
  }

  useEventListener(defaultWindow, 'keydown', (event: globalThis.KeyboardEvent) => {
    const key = props.shortcut.trim().toLowerCase()
    if (!key || !shortcutsEnabled.value || props.disabled || event.defaultPrevented) return
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
    if (event.key.toLowerCase() !== key || isShortcutClaimed(`meta+${key}`)) return
    event.preventDefault()
    emit('open', event)
  })

  const ROOT_CLASS =
    'group/search-trigger relative inline-flex h-8 w-56 min-w-0 shrink cursor-pointer items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-input) ' +
    'bg-(--bg-surface) px-(--spacing-sm) text-start text-(--text-default) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none not-data-[disabled]:[&:not(:focus-visible)]:hover:border-(--border-strong) focus-ring-offset ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:bg-(--bg-disabled) data-[disabled]:text-(--text-disabled) ' +
    'data-[collapsible=true]:border-(--border-default) data-[collapsible=true]:@2xl:border-(--border-input) ' +
    'data-[collapsible=true]:w-8 data-[collapsible=true]:shrink-0 data-[collapsible=true]:justify-center ' +
    'data-[collapsible=true]:px-0 data-[collapsible=true]:@2xl:w-56 ' +
    'data-[collapsible=true]:@2xl:shrink data-[collapsible=true]:@2xl:justify-start data-[collapsible=true]:@2xl:px-(--spacing-sm)'

  const ICON_CLASS =
    'inline-flex shrink-0 items-center justify-center text-label-sm text-(--text-muted) ' +
    'group-data-[disabled]/search-trigger:text-(--text-disabled) group-data-[collapsible=true]/search-trigger:text-button-md ' +
    'group-data-[collapsible=true]/search-trigger:@2xl:text-label-sm'

  const LABEL_CLASS =
    'min-w-0 flex-1 truncate text-label-sm text-(--text-muted) group-data-[disabled]/search-trigger:text-(--text-disabled) ' +
    'group-data-[collapsible=true]/search-trigger:hidden group-data-[collapsible=true]/search-trigger:@2xl:inline'
</script>

<template>
  <component
    :is="collapsible ? Tooltip : Bare"
    v-bind="
      collapsible
        ? {
            content: resolvedLabel,
            side: 'bottom',
            disabled: disabled || !folded,
            class: 'min-w-0 @2xl:shrink',
            'data-testid': `${testId}__tooltip`
          }
        : {}
    "
  >
    <button
      data-slot="search-trigger"
      ref="buttonEl"
      type="button"
      v-bind="$attrs"
      :data-testid="testId"
      :data-collapsible="collapsible ? 'true' : 'false'"
      :data-folded="iconOnly ? '' : undefined"
      :data-disabled="disabled ? '' : undefined"
      :disabled="disabled && !reasoned"
      :aria-disabled="reasoned || undefined"
      :title="reasoned ? disabledReason : undefined"
      :aria-keyshortcuts="keyShortcuts"
      :class="ROOT_CLASS"
      @click="onClick"
    >
      <span
        :class="ICON_CLASS"
        aria-hidden="true"
        :data-testid="`${testId}__icon`"
      >
        <i class="az az-search" />
      </span>
      <span
        class="sr-only"
        :data-testid="`${testId}__name`"
        >{{ resolvedLabel }}</span
      >
      <span
        ref="labelEl"
        aria-hidden="true"
        :class="LABEL_CLASS"
        :data-testid="`${testId}__label`"
        >{{ resolvedLabel }}</span
      >
      <Kbd
        v-if="keyShortcuts"
        meta
        size="small"
        aria-hidden="true"
        :data-testid="`${testId}__shortcut`"
        class="shrink-0 group-data-[collapsible=true]/search-trigger:hidden group-data-[collapsible=true]/search-trigger:@2xl:inline-flex pointer-coarse:hidden!"
        >{{ shortcut.trim().toUpperCase() }}</Kbd
      >
      <span
        aria-hidden="true"
        data-slot="touch-target"
        class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
      />
    </button>
  </component>
</template>
