<script setup lang="ts">
  import { computed, inject, useAttrs, useId } from 'vue'

  import { LocaleInjectionKey, useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { safeHref } from '../../../utils/safe-href'
  import SourcesLink from './parts/sources-link.vue'
  import SourcesMark from './parts/sources-mark.vue'
  import type { SourcesItem } from './types'
  import { sourceCited, sourceMeta } from './types'

  export type { SourcesItem }

  defineOptions({
    name: 'Sources',
    inheritAttrs: false
  })

  export interface SourcesProps {
    /** The sources behind the response, in citation order; item `n` is what `[n]` points at. */
    items?: SourcesItem[]
    /** Label of the toggle that opens the list. Empty shows `Sources` and names the toggle with the count (`3 sources`). */
    title?: string
    /** Initial open state when uncontrolled. */
    defaultOpen?: boolean
  }

  const props = withDefaults(defineProps<SourcesProps>(), {
    items: () => [],
    title: '',
    defaultOpen: false
  })

  /** Controlled open state of the list. Use with `v-model:open`; while unbound it follows `defaultOpen` and toggles locally. */
  const open = defineModel<boolean>('open', { default: undefined as never })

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

  const attrs = useAttrs()
  const { t, locale } = useTranslate({ sources: en.sources })
  const context = inject(LocaleInjectionKey, null)
  const uid = useId()
  const listId = `${uid}-list`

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

  function toggle(): void {
    open.value = !isOpen.value
  }

  const TRIGGER_CLASS =
    'relative inline-flex min-h-8 w-fit max-w-full items-center gap-(--spacing-xs) whitespace-nowrap rounded-(--shape-control) text-body-sm text-(--text-muted) ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none pointer-coarse:min-h-11 ' +
    'hover:text-(--text-default) focus-ring'

  const CHEVRON_CLASS =
    'az az-chevron-right shrink-0 text-body-xs transition-transform duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90'
</script>

<template>
  <div
    v-if="items.length"
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="sources"
    :data-state="state"
    class="flex w-full min-w-0 flex-col"
  >
    <button
      type="button"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-controls="listId"
      :aria-label="triggerName || undefined"
      :data-testid="`${testId}__trigger`"
      :data-state="state"
      :class="TRIGGER_CLASS"
      @click="toggle"
    >
      <span
        aria-hidden="true"
        :data-testid="`${testId}__marks`"
        class="flex shrink-0 items-center"
      >
        <SourcesMark
          v-for="(item, i) in marks"
          :key="`${i}-${item.title}`"
          :item="item"
          :data-testid="`${testId}__mark`"
          class="ring-2 ring-(--bg-canvas) not-first:-ms-2"
        />
      </span>
      <span
        v-if="extra > 0"
        aria-hidden="true"
        :data-testid="`${testId}__extra`"
        :data-extra="t('sources.extra', { count: extra })"
        class="tabular-nums before:content-[attr(data-extra)]"
      />
      <span class="truncate">{{ heading }}</span>
      <span
        aria-hidden="true"
        class="flex size-4 shrink-0 items-center justify-center"
      >
        <i
          :data-state="state"
          :class="CHEVRON_CLASS"
        />
      </span>
      <span
        aria-hidden="true"
        data-slot="touch-target"
        class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
      />
    </button>
    <Transition
      enter-active-class="
        transition-all duration-fast-02 ease-productive-entrance motion-reduce:transition-none *:transition-opacity *:duration-fast-02
        *:ease-productive-entrance *:motion-reduce:transition-none
      "
      enter-from-class="grid-rows-[0fr] *:opacity-0"
      enter-to-class="grid-rows-[1fr] *:opacity-100"
      leave-active-class="
        transition-all duration-fast-02 ease-productive-exit motion-reduce:transition-none *:transition-opacity *:duration-fast-02
        *:ease-productive-exit *:motion-reduce:transition-none
      "
      leave-from-class="grid-rows-[1fr] *:opacity-100"
      leave-to-class="grid-rows-[0fr] *:opacity-0"
    >
      <div
        v-show="isOpen"
        :id="listId"
        :data-testid="`${testId}__list`"
        class="grid"
      >
        <div class="min-h-0 overflow-hidden">
          <div class="flex flex-col pt-(--spacing-2xs)">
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
        </div>
      </div>
    </Transition>
  </div>
</template>
