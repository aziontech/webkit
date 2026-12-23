<script setup lang="ts">
  import { computed, nextTick, provide, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { logicalArrowKey, useDirection } from '../../../composables/use-direction'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { PaginationInjectionKey } from './injection-key'
  import PaginationButton from './pagination-button/pagination-button.vue'
  import PaginationDescription from './pagination-description/pagination-description.vue'
  import PaginationPageSize from './pagination-page-size/pagination-page-size.vue'

  type PageFit = 'both' | 'wide' | 'narrow'
  type PageItem = { type: 'page' | 'more'; value: number; key: string; fit: PageFit }
  type PageWindow = { pages: number[]; moreStart: boolean; moreEnd: boolean }

  defineOptions({
    name: 'Pagination',
    inheritAttrs: false
  })

  export interface PaginationProps {
    /** Total item count. When set, the Pagination runs in data-driven mode and renders its own controls. */
    total?: number
    /** Page-size options offered in the rows-per-page selector. */
    pageSizeOptions?: number[]
    /** Page numbers shown on each side of the current page before collapsing into an overflow ellipsis. */
    siblingCount?: number
    /** Accessible name for the navigation landmark. Empty uses the locale catalog (`Pagination`). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<PaginationProps>(), {
    total: undefined,
    pageSizeOptions: () => [10, 25, 50, 100],
    siblingCount: 1,
    ariaLabel: ''
  })

  /** Current page, 1-based (data-driven mode). Supports v-model:page. */
  const page = defineModel<number>('page', { default: 1 })
  /** Rows per page (data-driven mode). Supports v-model:page-size. */
  const pageSize = defineModel<number>('pageSize', { default: 10 })

  defineSlots<{
    info(): unknown
    default(): unknown
    controls(): unknown
  }>()

  const attrs = useAttrs()
  const dir = useDirection()
  const { t } = useTranslate({ pagination: en.pagination })
  const { announce } = useAnnouncer()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'pagination'
  )

  provide(PaginationInjectionKey, { testId: testId.value })

  const dataDriven = computed<boolean>(() => props.total !== undefined)

  const pageCount = computed<number>(() =>
    props.total === undefined ? 0 : Math.max(1, Math.ceil(props.total / pageSize.value))
  )

  const currentPage = computed<number>(() =>
    Math.min(Math.max(1, page.value), pageCount.value || 1)
  )

  watch(
    currentPage,
    (clamped) => {
      if (dataDriven.value && (props.total ?? 0) > 0 && page.value !== clamped) page.value = clamped
    },
    { immediate: true }
  )

  const rangeStart = computed<number>(() =>
    !props.total ? 0 : (currentPage.value - 1) * pageSize.value + 1
  )

  const rangeEnd = computed<number>(() =>
    Math.min(currentPage.value * pageSize.value, props.total ?? 0)
  )

  const range = (start: number, end: number): number[] => {
    const out: number[] = []
    for (let i = start; i <= end; i++) out.push(i)
    return out
  }

  const pageWindow = (siblings: number): PageWindow => {
    const count = pageCount.value
    const current = currentPage.value
    if (count <= siblings * 2 + 5)
      return { pages: range(1, count), moreStart: false, moreEnd: false }

    const leftSibling = Math.max(current - siblings, 1)
    const rightSibling = Math.min(current + siblings, count)
    const moreStart = leftSibling > 2
    const moreEnd = rightSibling < count - 1
    const edgeCount = 3 + 2 * siblings

    if (!moreStart) return { pages: [...range(1, edgeCount), count], moreStart, moreEnd }
    if (!moreEnd) return { pages: [1, ...range(count - edgeCount + 1, count)], moreStart, moreEnd }
    return { pages: [1, ...range(leftSibling, rightSibling), count], moreStart, moreEnd }
  }

  const pageItems = computed<PageItem[]>(() => {
    const wide = pageWindow(Math.max(0, props.siblingCount))
    const narrow = pageWindow(0)

    const more = (key: string, inWide: boolean, inNarrow: boolean): PageItem[] =>
      inWide || inNarrow
        ? [
            {
              type: 'more',
              value: 0,
              key,
              fit: inWide && inNarrow ? 'both' : inWide ? 'wide' : 'narrow'
            }
          ]
        : []
    const pages = wide.pages.map<PageItem>((value) => ({
      type: 'page',
      value,
      key: `page-${value}`,
      fit: narrow.pages.includes(value) ? 'both' : 'wide'
    }))
    return [
      ...pages.slice(0, 1),
      ...more('more-start', wide.moreStart, narrow.moreStart),
      ...pages.slice(1, -1),
      ...more('more-end', wide.moreEnd, narrow.moreEnd),
      ...pages.slice(1).slice(-1)
    ]
  })

  const announceRange = () =>
    void nextTick(() =>
      announce(
        t('pagination.info', {
          start: rangeStart.value,
          end: rangeEnd.value,
          total: props.total ?? 0,
          count: props.total ?? 0
        })
      )
    )

  const goToPage = (next: number) => {
    const clamped = Math.min(Math.max(1, next), pageCount.value)
    if (clamped === currentPage.value) return
    page.value = clamped
    announceRange()
  }

  const onPrevious = () => goToPage(currentPage.value - 1)
  const onNext = () => goToPage(currentPage.value + 1)

  const onControlsKeydown = (event: globalThis.KeyboardEvent) => {
    if (!dataDriven.value) return
    const key = logicalArrowKey(event.key, dir.value)
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const controls = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    goToPage(currentPage.value + (key === 'ArrowRight' ? 1 : -1))
    void nextTick(() => {
      const focused = globalThis.document?.activeElement
      const onStep = focused?.matches('[data-type=previous], [data-type=next]')
      if (onStep && controls?.contains(focused ?? null)) return
      controls?.querySelector<HTMLElement>('[aria-current="page"]')?.focus()
    })
  }

  const onItemClick = (item: PageItem) => {
    if (item.type === 'page') goToPage(item.value)
  }

  const onPageSizeChange = (value: number) => {
    pageSize.value = value
    if (page.value !== 1) {
      page.value = 1
    }
    announceRange()
  }
</script>

<template>
  <nav
    data-slot="pagination"
    v-bind="$attrs"
    :aria-label="ariaLabel || t('pagination.label')"
    :data-testid="testId"
    class="@container/pagination flex w-full flex-wrap items-center justify-between gap-(--spacing-sm) text-(--text-default)"
  >
    <div class="flex min-w-0 items-center">
      <slot name="info">
        <PaginationDescription v-if="dataDriven">
          {{
            t('pagination.info', {
              start: rangeStart,
              end: rangeEnd,
              total: total ?? 0,
              count: total ?? 0
            })
          }}
        </PaginationDescription>
      </slot>
    </div>
    <div
      class="flex min-w-0 flex-auto flex-wrap items-center justify-end gap-(--spacing-xs) pointer-coarse:gap-y-(--spacing-md)"
    >
      <div
        role="presentation"
        class="inline-flex h-(--height-control-sm) min-w-0 items-center rounded-(--shape-control) border-(length:--border-width-default) border-solid border-(--border-default)"
        @keydown="onControlsKeydown"
      >
        <template v-if="dataDriven">
          <PaginationButton
            type="previous"
            :aria-label="t('pagination.previous')"
            :disabled="currentPage <= 1"
            @click="onPrevious"
          />
          <PaginationButton
            v-for="item in pageItems"
            :key="item.key"
            :type="item.type === 'more' ? 'more' : 'number'"
            :data-fit="item.fit"
            class="not-pointer-coarse:data-[fit=narrow]:hidden @sm/pagination:data-[fit=narrow]:hidden pointer-coarse:@max-sm/pagination:data-[fit=wide]:hidden"
            :active="item.type === 'page' && item.value === currentPage"
            :aria-label="
              item.type === 'page' ? t('pagination.page', { page: item.value }) : undefined
            "
            @click="onItemClick(item)"
          >
            {{ item.type === 'page' ? item.value : '' }}
          </PaginationButton>
          <PaginationButton
            type="next"
            :aria-label="t('pagination.next')"
            :disabled="currentPage >= pageCount"
            @click="onNext"
          />
        </template>
        <slot v-else />
      </div>
      <slot name="controls">
        <PaginationPageSize
          v-if="dataDriven"
          :model-value="pageSize"
          :options="pageSizeOptions"
          @update:model-value="onPageSizeChange"
        />
      </slot>
    </div>
  </nav>
</template>
