<script setup lang="ts">
  import { computed, ref, useAttrs, useId } from 'vue'

  import { useFieldControl } from '../../../composables/use-field-control'
  import { useTeleportReady } from '../../../composables/use-teleport-ready'
  import { usePortalLocale, useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import ListState from '../../feedback/list-state/list-state.vue'
  import Spinner from '../../feedback/spinner/spinner.vue'
  import Input from '../input/input.vue'
  import { useComboboxCommit } from './composables/use-combobox-commit'
  import { provideComboboxContext } from './composables/use-combobox-context'
  import { useComboboxFocus } from './composables/use-combobox-focus'
  import { useComboboxKeyboard } from './composables/use-combobox-keyboard'
  import { useComboboxPanel } from './composables/use-combobox-panel'
  import { useComboboxRows } from './composables/use-combobox-rows'
  import { useComboboxScroll } from './composables/use-combobox-scroll'
  import { useComboboxSearch } from './composables/use-combobox-search'
  import { useComboboxText } from './composables/use-combobox-text'
  import { type ComboboxRow, hasListState, isDisabledRow } from './lib/combobox-rows'
  import ComboboxSections from './parts/combobox-sections.vue'
  import type { ComboboxOption, ComboboxOptionRender, ComboboxSize } from './types'

  defineOptions({ name: 'Combobox', inheritAttrs: false })

  export type { ComboboxOption, ComboboxSize } from './types'

  export interface ComboboxProps {
    /** Suggestions: `{ value, label?, description?, group?, disabled? }`. */
    options?: ComboboxOption[]
    /** Placeholder of the field. */
    placeholder?: string
    /** Leading icon of the field. Empty shows none. */
    icon?: string
    /** Accessible name when no `Field` label names the field. */
    ariaLabel?: string
    /** Size token, as `Input`: 28 / 32 / 40 px. */
    size?: ComboboxSize
    /** Accepts a typed value that matches no option, offered as `Use "…"`. */
    allowCustom?: boolean
    /** Filters `options` by the typed text. Turn off when the server filters on `search`. */
    filter?: boolean
    /** Shows a clear button while the field has a value. */
    clearable?: boolean
    /** Shows a spinner in the field and the loading row of the list while options are fetched. */
    loading?: boolean
    /** Message of a failed load. Non-empty shows it in the list with a Try again button that emits `retry`. */
    error?: string
    /** Title shown when there are no options and no typed text narrows them. Set it to open the list on a field with no options. */
    emptyTitle?: string
    /** Supporting line under the empty title. */
    emptyDescription?: string
    /** Text shown when the typed text matches no option. Empty uses the locale catalog. */
    noMatch?: string
    /** Disables the field. */
    disabled?: boolean
    /** Shows the value without the list or editing. */
    readonly?: boolean
    /** Marks the field required (`aria-required`). */
    required?: boolean
    /** Marks the field invalid (`aria-invalid`, danger border). */
    invalid?: boolean
    /** Initial open state of the list when uncontrolled (v-model:open unbound). */
    defaultOpen?: boolean
  }

  const props = withDefaults(defineProps<ComboboxProps>(), {
    options: () => [],
    placeholder: '',
    icon: 'az az-search',
    ariaLabel: '',
    size: 'medium',
    allowCustom: true,
    filter: true,
    clearable: false,
    loading: false,
    error: '',
    emptyTitle: '',
    emptyDescription: '',
    noMatch: '',
    disabled: false,
    readonly: false,
    required: false,
    invalid: false,
    defaultOpen: false
  })

  const emit = defineEmits<{
    search: [text: string]
    create: [event: MouseEvent | KeyboardEvent | FocusEvent, value: string]
    retry: [event: MouseEvent]
  }>()

  const model = defineModel<string>({ default: '' })
  /** Whether the list is open (v-model:open); omit for uncontrolled, seeded by defaultOpen. The list shows while open and it has rows or a list state to show. */
  const openModel = defineModel<boolean>('open', { default: undefined as never })

  const slots = defineSlots<{
    /** Replaces the content of one option row. */
    option(props: { option: ComboboxOption; active: boolean; selected: boolean }): unknown
    /** After the list and its list state, inside the panel: ComboboxLoadMore. */
    'load-more'(): unknown
  }>()

  const attrs = useAttrs()
  const { t, locale } = useTranslate({ combobox: en.combobox })
  const portalLocale = usePortalLocale()
  const uid = useId()
  const listId = `${uid}-listbox`

  const { invalid: isInvalid, disabled: isDisabled } = useFieldControl({
    invalid: () => props.invalid,
    disabled: () => props.disabled
  })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'combobox'
  })

  const inputAttrs = computed(() => {
    const rest: Record<string, unknown> = { ...attrs }
    delete rest['class']
    delete rest['data-testid']
    return rest
  })

  const anchorEl = ref<HTMLElement | null>(null)
  const panelEl = ref<HTMLElement | null>(null)
  const listboxEl = ref<HTMLElement | null>(null)
  const open = computed<boolean>({
    get: () => openModel.value ?? props.defaultOpen,
    set: (next) => {
      if (next !== open.value) openModel.value = next
    }
  })
  const active = ref(-1)
  const { text, typing, setText, displayOf } = useComboboxText(model, props)

  const query = computed(() => (typing.value ? text.value.trim() : ''))

  const { exactMatch, sections, rows } = useComboboxRows(props, query, locale, uid)

  const filtered = computed(() => typing.value && Boolean(query.value))

  const expanded = computed(
    () => open.value && (rows.value.length > 0 || filtered.value || hasListState(props))
  )

  const { loadingMore } = provideComboboxContext(
    () => rows.value.length,
    () => !props.loading && !props.error && rows.value.length > 0
  )

  const activeId = computed(() =>
    expanded.value && active.value >= 0 ? rows.value[active.value]?.id : undefined
  )

  const activeRow = (id: string) => activeId.value === id
  const renderOption: ComboboxOptionRender = (scope) => slots.option?.(scope)

  const { resolvedSide, resolvedAlign, panelSizing, measureAnchor } = useComboboxPanel(
    anchorEl,
    panelEl,
    expanded,
    () => close()
  )

  const setOpen = (next: boolean) => {
    if (next && (isDisabled.value || props.readonly)) return
    if (next) measureAnchor()
    open.value = next
    if (!next) active.value = -1
  }

  const close = () => {
    if (focusIsInPanel()) focusInput()
    setOpen(false)
  }

  const commit = useComboboxCommit(
    model,
    text,
    typing,
    setText,
    props,
    exactMatch,
    displayOf,
    close,
    (event, value) => emit('create', event, value)
  )

  const { setLazy, scrollActiveIntoView } = useComboboxScroll(
    rows,
    activeId,
    listboxEl,
    () => model.value,
    expanded,
    typing
  )

  const search = useComboboxSearch(typing, props, (value) => emit('search', value))

  const onInput = (value: string) => {
    setText(value, true)
    active.value = -1
    setOpen(true)
    search(value)
  }

  const onFocusout = (event: FocusEvent) => {
    if (staysInside(event)) return
    commit.commitText(event)
    close()
  }

  const keyboard = useComboboxKeyboard(
    rows,
    active,
    open,
    expanded,
    typing,
    setOpen,
    scrollActiveIntoView,
    commit,
    () => text.value !== displayOf(model.value)
  )

  const { focusInput, focusIsInPanel, staysInside, onInputKeydown, onPanelKeydown } =
    useComboboxFocus(anchorEl, panelEl, expanded, keyboard, () => setOpen(true))

  const onKeydown = (event: KeyboardEvent) => {
    if (!props.readonly) onInputKeydown(event)
  }

  const onHover = (row: ComboboxRow) => {
    if (!isDisabledRow(row)) active.value = rows.value.indexOf(row)
  }

  const clear = () => {
    commit.reset()
    search('')
    focusInput()
  }

  const showClear = computed(
    () => props.clearable && Boolean(text.value) && !isDisabled.value && !props.readonly
  )

  const PANEL_CLASS =
    'fixed z-(--z-control-overlay) flex max-h-80 flex-col gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) ' +
    'bg-(--bg-surface-raised) p-(--spacing-2xs) shadow-(--shadow-xs)'

  const teleportReady = useTeleportReady()
</script>

<template>
  <div
    :class="attrs.class"
    :data-testid="testId"
    data-slot="combobox"
    :data-state="expanded ? 'open' : 'closed'"
    :data-disabled="isDisabled || null"
    :data-invalid="isInvalid || null"
    class="relative w-full min-w-0"
  >
    <div
      ref="anchorEl"
      :data-clearable="showClear || null"
      class="relative w-full [&[data-clearable]>[data-slot=input]]:pe-[calc(var(--spacing-md)*2+var(--spacing-2xs))]"
    >
      <Input
        v-bind="inputAttrs"
        :model-value="text"
        :size="size"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :invalid="invalid"
        :spellcheck="false"
        autocomplete="off"
        role="combobox"
        aria-autocomplete="list"
        :aria-label="ariaLabel || undefined"
        :aria-expanded="expanded"
        :aria-controls="listId"
        :aria-activedescendant="activeId"
        :data-testid="`${testId}__input`"
        @update:model-value="onInput"
        @focus="setOpen(true)"
        @blur="onFocusout"
        @keydown="onKeydown"
      >
        <template
          v-if="icon"
          #leading
        >
          <i
            :class="icon"
            aria-hidden="true"
          />
        </template>
        <template
          v-if="loading"
          #trailing
        >
          <Spinner
            class="size-3.5 text-(--text-muted)"
            :data-testid="`${testId}__spinner`"
          />
        </template>
      </Input>
      <IconButton
        v-if="showClear"
        icon="az az-x"
        :aria-label="t('combobox.clear')"
        variant="ghost"
        size="small"
        class="absolute end-(--spacing-2xs) top-1/2 -translate-y-1/2"
        :data-testid="`${testId}__clear`"
        @mousedown.prevent
        @click="clear"
      />
    </div>
    <Teleport
      to="body"
      :disabled="!teleportReady"
    >
      <Transition
        enter-active-class="popup-enter"
        leave-active-class="popup-leave"
      >
        <div
          v-show="expanded"
          ref="panelEl"
          role="presentation"
          :dir="portalLocale.dir"
          :lang="portalLocale.lang"
          :data-testid="`${testId}__panel`"
          :data-side="resolvedSide"
          :data-align="resolvedAlign"
          :style="panelSizing"
          :class="PANEL_CLASS"
          @mousedown.prevent
          @focusout="onFocusout"
          @keydown="onPanelKeydown"
        >
          <ul
            v-show="expanded"
            :id="listId"
            ref="listboxEl"
            role="listbox"
            :aria-label="ariaLabel || t('combobox.suggestions')"
            :aria-busy="loading || loadingMore || undefined"
            :data-testid="`${testId}__listbox`"
            class="m-0 flex min-h-0 list-none flex-col gap-(--spacing-2xs) overflow-y-auto overscroll-contain p-0 empty:hidden"
          >
            <ComboboxSections
              :sections="sections"
              :selected="model"
              :active-row="activeRow"
              :render-option="slots.option !== undefined ? renderOption : undefined"
              :test-id="testId"
              :set-lazy="setLazy"
              @commit="commit.commitRow"
              @hover="onHover"
            />
          </ul>
          <ListState
            v-if="open"
            size="small"
            :loading="loading"
            :loading-label="t('combobox.loading')"
            :error="error"
            :empty-title="emptyTitle"
            :empty-description="emptyDescription"
            :no-match="noMatch || t('combobox.noMatch')"
            :count="rows.length"
            :filtered="filtered"
            @retry="emit('retry', $event)"
          />
          <slot
            v-if="open"
            name="load-more"
          />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
