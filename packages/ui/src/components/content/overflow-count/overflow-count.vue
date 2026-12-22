<script setup lang="ts">
  import { computed, nextTick, ref, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { intlLocale, useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { safeHref } from '../../../utils/safe-href'
  import Button from '../../action/button/button.vue'
  import Input from '../../input/input/input.vue'
  import Popover from '../../overlay/popover/popover.vue'
  import PopoverContent from '../../overlay/popover/popover-content/popover-content.vue'
  import PopoverTitle from '../../overlay/popover/popover-title/popover-title.vue'
  import PopoverTrigger from '../../overlay/popover/popover-trigger/popover-trigger.vue'
  import Tag from '../tag/tag.vue'

  export interface OverflowCountEntry {
    label: string
    href?: string
  }

  export type OverflowCountItem = string | OverflowCountEntry

  export type OverflowCountNoun = string | { one: string; other: string }

  defineOptions({
    name: 'OverflowCount',
    inheritAttrs: false
  })

  export interface OverflowCountProps {
    /** The hidden items. The chip reads a plus sign and the count; an item with `href` opens in a new tab. */
    items?: OverflowCountItem[]
    /** What the items are, for the summary and the trigger's name. Empty uses the catalog (`item` / `items`). */
    noun?: OverflowCountNoun
  }

  const props = withDefaults(defineProps<OverflowCountProps>(), {
    items: () => [],
    noun: ''
  })

  defineSlots<{
    /** One list entry; replaces the built-in text or link. */
    item(props: { item: OverflowCountEntry; index: number }): unknown
  }>()

  const SEARCH_THRESHOLD = 7
  const BATCH = 10

  const attrs = useAttrs()
  const { t, locale } = useTranslate({ overflowCount: en.overflowCount, common: en.common })
  const { announce, prepare } = useAnnouncer()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'overflow-count'
  )

  const entries = computed<OverflowCountEntry[]>(() =>
    props.items.map((item) => (typeof item === 'string' ? { label: item } : item))
  )
  const total = computed<number>(() => entries.value.length)

  const chipLabel = computed<string>(
    () => `+${new Intl.NumberFormat(intlLocale(locale.value)).format(total.value)}`
  )

  const nounFor = (count: number): string => {
    const noun = props.noun
    if (!noun) return t('overflowCount.noun', { count })
    if (typeof noun === 'string') return noun
    const rule = new Intl.PluralRules(locale.value).select(count)
    return rule === 'one' ? noun.one : noun.other
  }

  const open = ref<boolean>(false)
  const query = ref<string>('')
  const shown = ref<number>(BATCH)

  const searchable = computed<boolean>(() => total.value > SEARCH_THRESHOLD)
  const matches = computed<OverflowCountEntry[]>(() => {
    const needle = query.value.trim().toLowerCase()
    if (!needle) return entries.value
    return entries.value.filter((entry) => entry.label.toLowerCase().includes(needle))
  })
  const visible = computed<OverflowCountEntry[]>(() => matches.value.slice(0, shown.value))
  const remaining = computed<number>(() => matches.value.length - visible.value.length)
  const nextBatch = computed<number>(() => Math.min(BATCH, remaining.value))

  const summary = computed<string>(() => {
    const paged = remaining.value > 0 || query.value.trim() !== ''
    return paged
      ? t('overflowCount.paged', {
          shown: visible.value.length,
          count: total.value,
          noun: nounFor(total.value)
        })
      : t('overflowCount.summary', { count: total.value, noun: nounFor(total.value) })
  })
  const triggerLabel = computed<string>(() =>
    t('overflowCount.showAll', { count: total.value, noun: nounFor(total.value) })
  )

  const listEl = ref<HTMLElement | null>(null)

  const focusPanel = (): void => {
    listEl.value?.closest<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true })
  }

  const loadMore = async (): Promise<void> => {
    const firstNew = visible.value.length
    shown.value += BATCH
    if (remaining.value > 0) return
    await nextTick()
    const next = listEl.value?.children[firstNew]?.querySelector<HTMLElement>(
      'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )
    if (next) next.focus()
    else focusPanel()
  }

  watch(open, (isOpen) => {
    if (isOpen) return
    query.value = ''
    shown.value = BATCH
  })
  watch(query, () => {
    shown.value = BATCH
  })
  watch(open, (isOpen) => {
    if (isOpen) prepare()
  })
  watch(summary, (next) => {
    if (open.value) announce(next)
  })

  let openedByTouch = false

  const onTriggerPointerdown = (event: PointerEvent): void => {
    openedByTouch = event.pointerType === 'touch'
  }

  watch(
    open,
    async (isOpen) => {
      if (!isOpen || !openedByTouch) return
      openedByTouch = false
      await nextTick()
      focusPanel()
    },
    { flush: 'post' }
  )

  const ENTRY_LINK_CLASS =
    'flex min-h-(--height-control-sm) items-center gap-(--spacing-2xs) rounded-(--shape-control) px-(--spacing-xs) py-(--spacing-2xs) text-body-sm text-(--text-default) no-underline ' +
    'transition-colors ' +
    'duration-fast-02 ease-productive-entrance hover:bg-(--bg-hover) hover:underline focus-ring ' +
    'motion-reduce:transition-none'
</script>

<template>
  <span
    v-if="total > 0"
    data-slot="overflow-count"
    v-bind="$attrs"
    :data-testid="testId"
    class="inline-flex shrink-0"
  >
    <Popover
      v-model:open="open"
      side="bottom"
      align="start"
      size="small"
      :data-testid="`${testId}__popover`"
    >
      <PopoverTrigger
        :aria-label="triggerLabel"
        :data-testid="`${testId}__trigger`"
        class="relative inline-flex min-h-6 items-center rounded-(--shape-control)"
        @click.stop
        @pointerdown="onTriggerPointerdown"
      >
        <Tag
          :label="chipLabel"
          severity="neutral"
          size="small"
          class="shrink-0 cursor-pointer tabular-nums"
        />
        <span
          aria-hidden="true"
          data-slot="touch-target"
          :data-testid="`${testId}__touch-target`"
          class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
        />
      </PopoverTrigger>

      <PopoverContent :data-testid="`${testId}__popover__panel`">
        <div
          class="flex flex-col gap-(--spacing-xs) border-b-(length:--border-width-default) border-solid border-(--border-default) px-(--spacing-sm) pb-(--spacing-xs) pt-(--spacing-sm)"
        >
          <PopoverTitle
            :data-testid="`${testId}__summary`"
            class="text-label-sm! text-(--text-muted)!"
          >
            {{ summary }}
          </PopoverTitle>
          <Input
            v-if="searchable"
            v-model="query"
            size="medium"
            :placeholder="t('overflowCount.search')"
            :aria-label="t('overflowCount.search')"
            :data-testid="`${testId}__search`"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </div>

        <ul
          ref="listEl"
          :data-testid="`${testId}__list`"
          class="max-h-(--container-xs) overflow-auto overscroll-contain p-(--spacing-2xs)"
        >
          <li
            v-for="(entry, index) in visible"
            :key="`${index}-${entry.label}`"
            :data-testid="`${testId}__item`"
            class="min-w-0"
          >
            <slot
              name="item"
              :item="entry"
              :index="index"
            >
              <a
                v-if="safeHref(entry.href)"
                :href="safeHref(entry.href) ?? undefined"
                target="_blank"
                rel="noopener noreferrer"
                :class="ENTRY_LINK_CLASS"
              >
                <span
                  dir="auto"
                  class="min-w-0 truncate"
                  >{{ entry.label }}</span
                >
                <span class="sr-only">{{ ` ${t('common.newTab')}` }}</span>
                <i
                  class="az az-external-link ms-auto shrink-0 text-body-xs leading-none"
                  aria-hidden="true"
                />
              </a>
              <span
                v-else
                dir="auto"
                class="block min-h-(--height-control-sm) truncate px-(--spacing-xs) py-(--spacing-2xs) text-body-sm text-(--text-default)"
                >{{ entry.label }}</span
              >
            </slot>
          </li>
        </ul>
        <p
          v-if="matches.length === 0"
          :data-testid="`${testId}__no-match`"
          class="px-(--spacing-xs) pb-(--spacing-sm) text-center text-body-sm text-(--text-muted)"
        >
          {{ t('overflowCount.noMatch', { query: query.trim() }) }}
        </p>

        <div
          v-if="remaining > 0"
          class="border-t-(length:--border-width-default) border-solid border-(--border-default) p-(--spacing-2xs)"
        >
          <Button
            :label="t('overflowCount.loadMore', { count: nextBatch })"
            variant="ghost"
            size="small"
            class="w-full"
            :data-testid="`${testId}__load-more`"
            @click="loadMore"
          />
        </div>
      </PopoverContent>
    </Popover>
  </span>
</template>
