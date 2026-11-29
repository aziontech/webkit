<script setup lang="ts">
  import { computed, h, inject, useAttrs, type VNodeArrayChildren } from 'vue'

  import { hasRenderedContent } from '../../../../utils/rendered-content'
  import ListState from '../../../feedback/list-state/list-state.vue'
  import { SelectInjectionKey, type SelectOptionItem } from '../injection-key'
  import { groupOptions } from '../lib/group-options'
  import SelectLabelProbe from '../parts/select-label-probe.vue'
  import SelectPanel from '../parts/select-panel.vue'
  import SelectGroup from '../select-group/select-group.vue'
  import SelectItem from '../select-item/select-item.vue'

  defineOptions({
    name: 'SelectContent',
    inheritAttrs: false
  })

  export interface SelectContentProps {
    /** The options are loading: a loading row stands in for them. */
    loading?: boolean
    /** Message of a failed load; non-empty replaces the options with it and a Try again button. */
    error?: string
    /** More options exist after the last one: a Load more button emits load-more. */
    moreRows?: boolean
    /** The next options are loading: a loading row replaces the Load more button. */
    loadingMore?: boolean
    /** Text shown when there are no options. Empty uses the locale catalog. */
    emptyTitle?: string
    /** Supporting line under the empty title. */
    emptyDescription?: string
    /** Text shown when a search leaves no options. Empty uses the locale catalog. */
    noMatch?: string
  }
  const props = withDefaults(defineProps<SelectContentProps>(), {
    loading: false,
    error: '',
    moreRows: false,
    loadingMore: false,
    emptyTitle: '',
    emptyDescription: '',
    noMatch: ''
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'load-more': [event: MouseEvent]
  }>()

  const ctx = inject(SelectInjectionKey)
  if (!ctx) {
    throw new Error('SelectContent must be used inside <Select>.')
  }

  const slots = defineSlots<{
    /** The options (SelectItem, SelectGroup); without it the root's options render. */
    default(): unknown
    /** Pinned above the list, for a search field. */
    search(): unknown
    /** Pinned below the list, for an action such as Create. */
    footer(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'select-content')

  const optionNode = (option: SelectOptionItem<unknown>) =>
    h(
      SelectItem,
      {
        key: String(option.value),
        value: option.value,
        icon: option.icon,
        disabled: option.disabled
      },
      () => option.label
    )

  const optionNodes = () =>
    groupOptions(ctx.options.value).map((section) =>
      section.group
        ? h(SelectGroup, { key: `group:${section.group}`, label: section.group }, () =>
            section.options.map(optionNode)
          )
        : section.options.map(optionNode)
    )

  const options = (): unknown => (slots.default ? slots.default() : optionNodes())

  const hasOptions = () => Boolean(slots.default) || ctx.options.value.length > 0
  const showOptions = computed(() => !props.loading && !props.error)

  const panelWidth = () =>
    ctx.variant.value === 'ghost'
      ? null
      : { minWidth: 'var(--container-3xs)', width: `${ctx.triggerEl.value?.offsetWidth ?? 0}px` }

  const rowCount = (): number => {
    const rows = ctx.rows.items.value.length
    if (rows || !slots.default) return rows || ctx.options.value.length
    return hasRenderedContent([slots.default()] as VNodeArrayChildren) ? 1 : 0
  }

  const listState = () => {
    const count = rowCount()
    const needed =
      props.loading || props.error || props.moreRows || props.loadingMore || count === 0
    if (!needed) return null
    return h(ListState, {
      size: 'small',
      loading: props.loading,
      error: props.error,
      moreRows: props.moreRows,
      loadingMore: props.loadingMore,
      emptyTitle: props.emptyTitle,
      emptyDescription: props.emptyDescription,
      noMatch: props.noMatch,
      count,
      filtered: Boolean(slots.search) && count === 0,
      class: 'px-(--spacing-2xs) pb-(--spacing-2xs)',
      'data-testid': `${testId.value}__list-state`,
      onRetry: (event: MouseEvent) => emit('retry', event),
      onLoadMore: (event: MouseEvent) => emit('load-more', event)
    })
  }

  const panelSlots = () => ({
    ...(showOptions.value && hasOptions() ? { default: options } : {}),
    ...(slots.search ? { search: slots.search } : {}),
    ...(slots.footer ? { footer: slots.footer } : {}),
    state: listState
  })

  const panel = () =>
    h(
      SelectPanel,
      {
        ...attrs,
        ctx,
        testId: testId.value,
        positioning: { collisionPadding: ctx.variant.value === 'ghost' ? 8 : { x: 0, y: 8 } },
        panelWidth,
        listbox: {
          textFieldSelector: 'input:not([type="checkbox"]):not([type="radio"]), textarea'
        },
        listAttrs: { 'aria-busy': props.loading || props.loadingMore || undefined },
        'data-slot': 'select-content',
        'data-variant': ctx.variant.value,
        class: ['data-[variant=ghost]:min-w-(--container-3xs)', attrs.class]
      },
      panelSlots()
    )
</script>

<template>
  <component :is="panel()" />
  <SelectLabelProbe
    v-if="$slots['default'] && !ctx.open.value && ctx.labelsPending.value"
    :data-testid="`${testId}__labels`"
  >
    <slot />
  </SelectLabelProbe>
</template>
