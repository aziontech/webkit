<script setup lang="ts">
  import { computed, inject, useAttrs, useId } from 'vue'

  import { LocaleInjectionKey, useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { safeHref } from '../../../utils/safe-href'
  import Popover from '../../overlay/popover/popover.vue'
  import PopoverContent from '../../overlay/popover/popover-content/popover-content.vue'
  import PopoverTrigger from '../../overlay/popover/popover-trigger/popover-trigger.vue'
  import SourcesLink from './parts/sources-link.vue'
  import SourcesMark from './parts/sources-mark.vue'
  import type { SourcesItem } from './types'
  import { sourceCited, sourceMeta } from './types'

  defineOptions({
    name: 'Sources',
    inheritAttrs: false
  })

  export type { SourcesItem }

  export interface SourcesProps {
    /** The sources behind the response, in citation order; item `n` is what `[n]` points at. */
    items?: SourcesItem[]
    /** Label of the pill that opens the panel. Empty shows `Sources` and names the pill with the count (`3 sources`). */
    title?: string
    /** Initial open state when uncontrolled. */
    defaultOpen?: boolean
  }

  interface SourcesRow {
    index: number
    item: SourcesItem
    href: string
    external: boolean
    line: string
  }

  interface SourcesGroup {
    key: 'cited' | 'more'
    label: string
    rows: SourcesRow[]
  }

  const props = withDefaults(defineProps<SourcesProps>(), {
    items: () => [],
    title: '',
    defaultOpen: false
  })

  /** Controlled open state of the panel. Use with `v-model:open`; while unbound it follows `defaultOpen` and toggles locally. */
  const open = defineModel<boolean>('open', { default: undefined as never })

  const attrs = useAttrs()
  const { t, locale } = useTranslate({ sources: en.sources })
  const context = inject(LocaleInjectionKey, null)
  const uid = useId()

  const testId = computed<string>(() => (attrs['data-testid'] as string | undefined) ?? 'sources')
  const heading = computed<string>(() => props.title || t('sources.label'))
  const triggerName = computed<string>(() =>
    props.title ? '' : t('sources.count', { count: props.items.length })
  )
  const marks = computed<SourcesItem[]>(() => {
    const cited = props.items.filter(sourceCited)
    return (cited.length ? cited : props.items).slice(0, 3)
  })
  const extra = computed<number>(() => props.items.length - marks.value.length)

  const rows = computed<SourcesRow[]>(() =>
    props.items.map((item, index) => {
      const href = safeHref(item.href) ?? ''
      return {
        index,
        item,
        href,
        external: /^https?:\/\//i.test(href),
        line: item.description?.trim() || sourceMeta(item, locale.value, context?.timeZone?.value)
      }
    })
  )

  const groups = computed<SourcesGroup[]>(() => {
    const all: SourcesGroup[] = [
      {
        key: 'cited',
        label: t('sources.cited'),
        rows: rows.value.filter((row) => sourceCited(row.item))
      },
      {
        key: 'more',
        label: t('sources.more'),
        rows: rows.value.filter((row) => !sourceCited(row.item))
      }
    ]
    return all.filter((group) => group.rows.length)
  })
  const grouped = computed<boolean>(() => groups.value.length > 1)

  const isOpen = computed<boolean>(() => open.value ?? props.defaultOpen)
  const state = computed<'open' | 'closed'>(() => (isOpen.value ? 'open' : 'closed'))

  function setOpen(value: boolean): void {
    open.value = value
  }

  const TRIGGER_CLASS =
    'relative inline-flex h-(--height-control-md) w-fit max-w-full items-center whitespace-nowrap rounded-(--shape-control) ps-(--spacing-2xs) pe-(--spacing-sm) ' +
    'text-label-md text-(--text-muted) transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'hover:bg-(--bg-hover) hover:text-(--text-default) focus-ring data-[state=open]:bg-(--bg-hover) data-[state=open]:text-(--text-default)'
</script>

<template>
  <div
    v-if="items.length"
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="sources"
    :data-state="state"
    class="flex w-fit max-w-full min-w-0"
  >
    <Popover
      :open="isOpen"
      side="auto"
      align="center"
      size="small"
      @update:open="setOpen"
    >
      <PopoverTrigger
        :data-testid="`${testId}__host`"
        class="max-w-full"
      >
        <button
          type="button"
          :aria-label="triggerName || undefined"
          :data-testid="`${testId}__trigger`"
          :data-state="state"
          :class="TRIGGER_CLASS"
        >
          <span
            class="flex h-(--height-control-md) min-w-0 flex-wrap items-center gap-x-(--spacing-xs) overflow-hidden"
          >
            <span
              aria-hidden="true"
              :data-testid="`${testId}__marks`"
              class="flex h-(--height-control-md) shrink-0 items-center"
            >
              <SourcesMark
                v-for="(item, i) in marks"
                :key="`${i}-${item.title}`"
                :item="item"
                :data-testid="`${testId}__mark`"
                class="ring-2 ring-(--bg-canvas) not-first:-ms-1"
              />
            </span>
            <span class="flex h-(--height-control-md) items-center">{{ heading }}</span>
            <span
              v-if="extra > 0"
              aria-hidden="true"
              dir="ltr"
              :data-testid="`${testId}__extra`"
              :data-extra="t('sources.extra', { count: extra })"
              class="flex h-(--height-control-md) items-center tabular-nums before:content-[attr(data-extra)]"
            />
          </span>
          <span
            aria-hidden="true"
            data-slot="touch-target"
            class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent :data-testid="`${testId}__list`">
        <div class="flex flex-col p-(--spacing-xs)">
          <template
            v-for="group in groups"
            :key="group.key"
          >
            <p
              v-if="grouped"
              :id="`${uid}-${group.key}`"
              :data-testid="`${testId}__group-label`"
              class="m-0 px-(--spacing-2xs) pt-(--spacing-xs) pb-(--spacing-2xs) text-label-sm text-(--text-muted)"
            >
              {{ group.label }}
            </p>
            <ul
              :aria-labelledby="grouped ? `${uid}-${group.key}` : undefined"
              :data-testid="`${testId}__group`"
              class="m-0 flex list-none flex-col p-0"
            >
              <li
                v-for="row in group.rows"
                :key="`${row.index}-${row.item.title}`"
                class="min-w-0"
              >
                <SourcesLink
                  :test-id="`${testId}__item`"
                  :item="row.item"
                  :href="row.href"
                  :target="row.external ? '_blank' : ''"
                  :line="row.line"
                />
              </li>
            </ul>
          </template>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>
