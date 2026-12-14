<script setup lang="ts" generic="TItem extends object = Record<string, unknown>">
  import { computed, type FunctionalComponent, useAttrs, useId } from 'vue'

  import { useHasListener } from '../../../composables/use-has-listener'
  import { useLazyChunks } from '../../../composables/use-lazy-chunks'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import EmptyState from '../../feedback/empty-state/empty-state.vue'
  import Skeleton from '../../feedback/skeleton/skeleton.vue'
  import Checkbox from '../../input/checkbox/checkbox.vue'
  import RadioGroup from '../../input/radio-group/radio-group.vue'
  import RadioGroupItem from '../../input/radio-group/radio-group-item/radio-group-item.vue'
  import type { CardListItemSlotProps, CardListSelectionMode } from './types'

  defineOptions({
    name: 'CardList',
    inheritAttrs: false
  })

  const props = withDefaults(
    defineProps<{
      /** The items, one card each. */
      items?: TItem[]
      /** Field that identifies an item; selection keys read it. */
      itemKey?: string
      /** No selection, one card, or several cards with a select-all above them. */
      selectionMode?: CardListSelectionMode
      /** Shows placeholder cards and sets aria-busy while true. */
      loading?: boolean
      /** Label and value rows each placeholder card draws while loading; match the fields the cards show. */
      loadingFields?: number
      /** Message of a failed load, shown in a danger state in place of the cards. Empty shows the cards. */
      error?: string
      /** Accessible name of the list. Empty uses the locale catalog. */
      ariaLabel?: string
    }>(),
    {
      items: () => [],
      itemKey: 'id',
      selectionMode: 'none',
      loading: false,
      loadingFields: 3,
      error: '',
      ariaLabel: ''
    }
  )

  const emit = defineEmits<{
    /** Try again was pressed in the failed state; the app reloads the items. */
    retry: [event: MouseEvent]
  }>()

  defineSlots<{
    /** Card title; names the card and its selection control. */
    header(props: CardListItemSlotProps<TItem>): unknown
    /** Card body: the item's fields. */
    default(props: CardListItemSlotProps<TItem>): unknown
    /** Shown when there are no items. */
    empty(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ cardList: en.cardList })
  const uid = useId()
  const hasListener = useHasListener()

  const testId = computed<string>(() => (attrs['data-testid'] as string | undefined) ?? 'card-list')
  const rootAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'data-testid'))
  )

  const keyOf = (item: TItem): string =>
    String((item as Record<string, unknown>)[props.itemKey] ?? '')

  const selectedKeys = defineModel<string[]>('selectedKeys', { default: () => [] })
  const selected = computed<string[]>(() => selectedKeys.value)

  const setSelected = (next: string[]): void => {
    selectedKeys.value = next
  }

  const selectedSet = computed<Set<string>>(() => new Set(selected.value))

  const toggle = (item: TItem, value: boolean): void => {
    const key = keyOf(item)
    const rest = selected.value.filter((k) => k !== key)
    setSelected(value ? [...rest, key] : rest)
  }

  const pageKeys = computed<string[]>(() => props.items.map(keyOf))
  const allSelected = computed<boolean>(
    () => pageKeys.value.length > 0 && pageKeys.value.every((k) => selectedSet.value.has(k))
  )
  const someSelected = computed<boolean>(
    () => !allSelected.value && pageKeys.value.some((k) => selectedSet.value.has(k))
  )
  const toggleAll = (value: boolean): void => {
    const onPage = new Set(pageKeys.value)
    const others = selected.value.filter((k) => !onPage.has(k))
    setSelected(value ? [...others, ...pageKeys.value] : others)
  }

  const { split, observe } = useLazyChunks({ rowHeight: 48, chunkSize: 60, threshold: 120 })
  const chunks = computed(() =>
    split(props.items.map((item, index) => ({ item, index, key: keyOf(item) })))
  )

  const headerId = (index: number): string => `${uid}-card-${index}`

  const Passthrough: FunctionalComponent = (_, { slots }) => slots['default']?.()
  const singleGroup = computed(() =>
    props.selectionMode === 'single'
      ? {
          modelValue: selected.value[0] ?? '',
          name: `${uid}-selection`,
          'aria-label': props.ariaLabel || t('cardList.label'),
          'data-testid': `${testId.value}__select`,
          'onUpdate:modelValue': (key: unknown) => setSelected([String(key)])
        }
      : null
  )
  const SKELETONS = 6
  const stateHeight = computed(() => {
    const fields = Math.max(props.loadingFields, 0)
    const card =
      `2 * var(--spacing-md) + 2 * var(--border-width-default) + 1.25rem + var(--spacing-sm) + ` +
      `${fields} * 1.25rem + ${Math.max(fields - 1, 0)} * var(--spacing-xs)`
    return { '--card-list-state-height': `max(15rem, calc(2 * (${card}) + var(--spacing-sm)))` }
  })
  const SKELETON_CARD_CLASS =
    'flex flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-md) ' +
    '@max-xl/card-list:nth-[n+3]:hidden @max-4xl/card-list:nth-[n+5]:hidden'

  const CARD_CLASS =
    'group/card-list-item flex min-w-0 flex-col gap-(--spacing-sm) rounded-(--shape-card) border ' +
    'border-(--border-default) bg-(--bg-surface) p-(--spacing-md) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none ' +
    'not-data-[selected]:hover:bg-(--bg-hover) ' +
    'data-[selected]:border-(--border-selected) data-[selected]:bg-(--bg-selected)'
</script>

<script lang="ts">
  export type { CardListItemSlotProps, CardListSelectionMode } from './types'
</script>

<template>
  <div
    data-slot="card-list"
    v-bind="rootAttrs"
    :data-testid="testId"
    :data-selection="selectionMode"
    :aria-busy="loading || undefined"
    :style="stateHeight"
    class="@container/card-list flex w-full min-w-0 flex-col gap-(--spacing-sm)"
  >
    <div
      v-if="selectionMode === 'multiple' && loading"
      aria-hidden="true"
      :data-testid="`${testId}__select-all-loading`"
      class="flex min-h-10 items-center gap-(--spacing-xs)"
    >
      <Skeleton
        width="1rem"
        height="1rem"
      />
      <Skeleton
        width="9rem"
        height="0.875rem"
      />
    </div>
    <div
      v-else-if="selectionMode === 'multiple' && !error && items.length > 0"
      :data-testid="`${testId}__select-all`"
      class="flex min-h-10 items-center gap-(--spacing-xs)"
    >
      <Checkbox
        :id="`${uid}-select-all`"
        :model-value="allSelected"
        :indeterminate="someSelected"
        @update:model-value="(value: unknown) => toggleAll(!!value)"
      />
      <label
        :for="`${uid}-select-all`"
        class="cursor-pointer text-label-sm text-(--text-default)"
        >{{ t('cardList.selectAll') }}</label
      >
    </div>

    <ul
      v-if="loading"
      :aria-label="ariaLabel || t('cardList.label')"
      :data-testid="`${testId}__list`"
      class="grid min-h-(--card-list-state-height) grid-cols-1 content-start gap-(--spacing-sm) @xl/card-list:grid-cols-2 @4xl/card-list:grid-cols-3 @6xl/card-list:grid-cols-4"
    >
      <li
        v-for="n in SKELETONS"
        :key="n"
        :data-testid="`${testId}__loading`"
        :class="SKELETON_CARD_CLASS"
      >
        <div class="flex min-h-5 items-center gap-(--spacing-sm)">
          <Skeleton
            height="1rem"
            width="60%"
          />
          <Skeleton
            v-if="selectionMode !== 'none'"
            class="ms-auto shrink-0"
            width="1rem"
            height="1rem"
          />
        </div>
        <div
          class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-(--spacing-sm) gap-y-(--spacing-xs)"
        >
          <template
            v-for="field in loadingFields"
            :key="field"
          >
            <div class="flex min-h-5 items-center">
              <Skeleton
                height="0.75rem"
                width="70%"
              />
            </div>
            <div class="flex min-h-5 items-center">
              <Skeleton
                height="0.875rem"
                width="85%"
              />
            </div>
          </template>
        </div>
      </li>
    </ul>

    <EmptyState
      v-else-if="error"
      severity="danger"
      size="small"
      icon="az az-circle-alert"
      :title="t('cardList.errorTitle')"
      :description="error"
      :data-testid="`${testId}__error`"
      class="min-h-(--card-list-state-height)"
    >
      <template
        v-if="hasListener('retry')"
        #actions
      >
        <Button
          :label="t('cardList.retry')"
          variant="secondary"
          size="small"
          icon="az az-refresh"
          :data-testid="`${testId}__retry`"
          @click="(event: MouseEvent) => emit('retry', event)"
        />
      </template>
    </EmptyState>

    <component
      :is="singleGroup ? RadioGroup : Passthrough"
      v-else-if="items.length > 0"
      v-bind="singleGroup ?? {}"
    >
      <ul
        :aria-label="ariaLabel || t('cardList.label')"
        :data-testid="`${testId}__list`"
        class="grid grid-cols-1 gap-(--spacing-sm) @xl/card-list:grid-cols-2 @4xl/card-list:grid-cols-3 @6xl/card-list:grid-cols-4"
      >
        <template
          v-for="chunk in chunks"
          :key="chunk.index"
        >
          <li
            v-if="!chunk.mounted"
            :ref="(el) => observe(el, chunk.index)"
            :data-chunk="chunk.index"
            aria-hidden="true"
            class="col-span-full"
            :style="{ height: `${chunk.estimatedHeight}px` }"
          />
          <template v-else>
            <li
              v-for="{ item, index, key, on } in chunk.items.map((entry) => ({
                ...entry,
                on: selectedSet.has(entry.key)
              }))"
              :key="key"
              :data-testid="`${testId}__card`"
              :data-selected="on || null"
              :data-state="on ? 'selected' : 'unselected'"
              :class="CARD_CLASS"
            >
              <div class="flex min-w-0 items-center gap-(--spacing-sm)">
                <div
                  :id="headerId(index)"
                  class="min-w-0 flex-1 text-label-md text-(--text-default)"
                >
                  <slot
                    name="header"
                    :item="item"
                    :index="index"
                    :selected="on"
                  />
                </div>
                <Checkbox
                  v-if="selectionMode === 'multiple'"
                  :model-value="on"
                  :aria-labelledby="headerId(index)"
                  :data-testid="`${testId}__select`"
                  @update:model-value="(value: unknown) => toggle(item, !!value)"
                />
                <RadioGroupItem
                  v-else-if="selectionMode === 'single'"
                  :value="key"
                  :aria-labelledby="headerId(index)"
                />
              </div>
              <div
                class="flex min-w-0 flex-col gap-(--spacing-xs) text-body-sm text-(--text-default)"
              >
                <slot
                  :item="item"
                  :index="index"
                  :selected="on"
                />
              </div>
            </li>
          </template>
        </template>
      </ul>
    </component>

    <div
      v-else
      :data-testid="`${testId}__empty`"
      class="flex min-h-(--card-list-state-height) flex-col justify-center"
    >
      <slot name="empty">
        <EmptyState
          size="small"
          icon="az az-layout-grid"
          :title="t('cardList.emptyTitle')"
          :description="t('cardList.emptyDescription')"
        />
      </slot>
    </div>
  </div>
</template>
