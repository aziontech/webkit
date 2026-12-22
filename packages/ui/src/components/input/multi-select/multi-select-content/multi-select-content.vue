<script setup lang="ts">
  import {
    computed,
    inject,
    onBeforeUnmount,
    ref,
    useAttrs,
    type VNodeArrayChildren,
    watch
  } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { hasRenderedContent } from '../../../../utils/rendered-content'
  import { findSlotItems } from '../../../../utils/slot-items'
  import ListState from '../../../feedback/list-state/list-state.vue'
  import { groupOptions } from '../../select/lib/group-options'
  import { LIST_CONTENT_DEFAULTS } from '../../select/lib/list-content-defaults'
  import SelectActionRow from '../../select/parts/select-action-row.vue'
  import SelectPanel from '../../select/parts/select-panel.vue'
  import { MultiSelectInjectionKey } from '../injection-key'
  import { valueKey } from '../lib/value-key'
  import MultiSelectGroup from '../multi-select-group/multi-select-group.vue'
  import MultiSelectItem from '../multi-select-item/multi-select-item.vue'

  defineOptions({
    name: 'MultiSelectContent',
    inheritAttrs: false
  })

  export interface MultiSelectContentProps {
    /** The options are loading: a loading row stands in for them. */
    loading?: boolean
    /** Message of a failed load; non-empty replaces the options with it and a Try again button. */
    error?: string
    /** More options exist after the last one: a Load more button emits load-more. */
    moreRows?: boolean
    /** The next options are loading: a loading row replaces the Load more button. */
    loadingMore?: boolean
    /** Options the next load brings. Above zero Load more reads Load N more. */
    moreCount?: number
    /** Text shown when there are no options. Empty uses the locale catalog. */
    emptyTitle?: string
    /** Supporting line under the empty title. */
    emptyDescription?: string
    /** Text shown when typed text leaves no options. Empty uses the locale catalog. */
    noMatch?: string
    /** Text of the footer action row, such as Create domain; non-empty renders the row, which emits action. */
    actionLabel?: string
    /** Azion icon class drawn in the action row's leading column. */
    actionIcon?: string
    /** Why the footer action is unavailable; non-empty disables the row and shows the reason as its title. */
    actionDisabledReason?: string
  }

  const props = withDefaults(defineProps<MultiSelectContentProps>(), LIST_CONTENT_DEFAULTS)

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'load-more': [event: MouseEvent]
    action: [event: MouseEvent | KeyboardEvent]
  }>()

  const ctx = inject(MultiSelectInjectionKey)
  if (!ctx) {
    throw new Error('MultiSelectContent must be used inside MultiSelect.')
  }

  const slots = defineSlots<{
    /** The options (MultiSelectItem); without it the root's options render. */
    default(): unknown
    /** Pinned above the list, for a search field. */
    search(): unknown
    /** Pinned below the list, above the action row, for content such as a hint. */
    footer(): unknown
  }>()

  const attrs = useAttrs()

  const { t } = useTranslate({ multiSelect: en.multiSelect })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'multi-select-content'
  })

  const sections = computed(() => groupOptions(ctx.options.value))

  const ProbeOptions = () =>
    findSlotItems(slots.default?.(), ctx.isSelected, MultiSelectItem, MultiSelectGroup)

  const hasOptions = () => Boolean(slots.default) || ctx.options.value.length > 0

  const panel = ref<InstanceType<typeof SelectPanel> | null>(null)

  const navigate = (key: string) => panel.value?.navigate(key)
  const enterPanel = () => panel.value?.enterPanel() ?? false

  const focusTarget = computed(() => ctx.controlEl.value ?? ctx.triggerEl.value)
  const typed = () => ctx.searchable.value
  const listbox = {
    textFieldSelector: 'input:not([type="checkbox"]), textarea',
    focusTarget,
    holdTab: typed,
    keepFocusOnOpen: typed
  }

  ctx.navigate.value = navigate
  ctx.enterPanel.value = enterPanel

  onBeforeUnmount(() => {
    if (ctx.navigate.value === navigate) ctx.navigate.value = null
    if (ctx.enterPanel.value === enterPanel) ctx.enterPanel.value = null
  })

  watch(
    () => ctx.query.value,
    (text) => {
      const lazy = panel.value?.lazy
      if (text.trim() && lazy?.hasHidden()) lazy.revealAll()
    }
  )

  const showOptions = computed(() => !props.loading && !props.error)
  const showDefault = () => showOptions.value && hasOptions()
  const forwardedSlots = () => (['search'] as const).filter((name) => slots[name])
  const hasFooter = () => Boolean(slots.footer) || props.actionLabel !== ''
  const rowCount = (): number => {
    const rows = ctx.visibleCount.value + (ctx.showCreate.value ? 1 : 0)
    if (rows || ctx.rows.items.value.length) return rows
    if (!slots.default) return ctx.options.value.length
    return hasRenderedContent([slots.default()] as VNodeArrayChildren) ? 1 : 0
  }
  const filtered = (count: number) =>
    ctx.query.value.trim() !== '' || (Boolean(slots.search) && count === 0)

  const onCreateKeydown = (event: globalThis.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      ctx.create(event)
      ctx.focusControl()
    }
  }

  const onCreateClick = (event: globalThis.MouseEvent) => {
    ctx.create(event)
    ctx.focusControl()
  }

  const onStatePress = () => {
    if (typed()) ctx.focusControl()
  }

  const onAction = (event: MouseEvent | KeyboardEvent) => {
    ctx.setOpen(false)
    ctx.focusControl()
    emit('action', event)
  }

  const CREATE_CLASS =
    'flex h-8 shrink-0 pointer-coarse:min-h-11 cursor-pointer select-none items-center gap-(--spacing-xs) rounded-(--shape-control) border-y border-transparent bg-clip-padding ' +
    'forced-colors:border-y-0 px-(--spacing-xs) py-(--spacing-2xs) text-label-sm text-(--text-default) outline-none transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:bg-(--bg-hover) focus-visible:bg-(--bg-hover) focus-ring-inset'
</script>

<template>
  <SelectPanel
    ref="panel"
    v-bind="$attrs"
    :ctx="ctx"
    :test-id="testId"
    data-slot="multi-select-content"
    :positioning="{ matchTriggerWidth: true }"
    :listbox="listbox"
    :list-attrs="{
      'aria-multiselectable': true,
      'aria-busy': loading || loadingMore || undefined,
      'data-empty': rowCount() === 0 || undefined,
      class: 'data-[empty]:py-0'
    }"
  >
    <template
      v-if="showDefault()"
      #default
    >
      <slot v-if="$slots['default']" />
      <template
        v-for="(section, index) in sections"
        v-else
        :key="section.group || index"
      >
        <MultiSelectGroup
          v-if="section.group"
          :label="section.group"
        >
          <MultiSelectItem
            v-for="option in section.options"
            :key="valueKey(option.value)"
            :value="option.value"
            :icon="option.icon"
            :disabled="option.disabled"
            >{{ option.label }}</MultiSelectItem
          >
        </MultiSelectGroup>
        <template v-else>
          <MultiSelectItem
            v-for="option in section.options"
            :key="valueKey(option.value)"
            :value="option.value"
            :icon="option.icon"
            :disabled="option.disabled"
            >{{ option.label }}</MultiSelectItem
          >
        </template>
      </template>
    </template>
    <template
      v-for="slot in forwardedSlots()"
      #[slot]
    >
      <slot :name="slot" />
    </template>
    <template
      v-if="hasFooter()"
      #footer
    >
      <slot name="footer" />
      <SelectActionRow
        v-if="actionLabel"
        :test-id="`${testId}__action`"
        :label="actionLabel"
        :icon="actionIcon"
        :disabled-reason="actionDisabledReason"
        column="indicator"
        @activate="onAction"
      />
    </template>
    <template #rows>
      <div
        v-if="showOptions && ctx.showCreate.value"
        role="option"
        tabindex="-1"
        aria-selected="false"
        data-variant="create"
        :data-testid="`${testId}__create`"
        :class="CREATE_CLASS"
        @click="onCreateClick"
        @keydown="onCreateKeydown"
      >
        <i
          class="az az-plus shrink-0 text-body-xs text-(--text-muted)"
          aria-hidden="true"
        />
        <span class="min-w-0 flex-1 truncate text-start"
          ><bdi>{{ t('multiSelect.add', { value: ctx.query.value.trim() }) }}</bdi></span
        >
      </div>
    </template>
    <template #state>
      <ListState
        size="small"
        :loading="loading"
        :loading-label="t('multiSelect.loading')"
        :error="error"
        :more-rows="moreRows"
        :loading-more="loadingMore"
        :more-count="moreCount"
        :empty-title="emptyTitle"
        :empty-description="emptyDescription"
        :no-match="noMatch || t('multiSelect.noMatch')"
        :count="rowCount()"
        :filtered="filtered(rowCount())"
        :data-alone="rowCount() === 0 || undefined"
        class="px-(--spacing-2xs) pb-(--spacing-2xs) data-[alone]:pt-(--spacing-2xs) data-[type=load-more]:px-0 data-[type=load-more]:pb-0"
        :data-testid="`${testId}__list-state`"
        @click.capture="onStatePress"
        @retry="emit('retry', $event)"
        @load-more="emit('load-more', $event)"
      />
    </template>
  </SelectPanel>
  <div
    hidden
    v-if="$slots['default'] && !ctx.open.value && ctx.labelsPending.value"
    :data-testid="`${testId}__labels`"
  >
    <ProbeOptions />
  </div>
</template>
