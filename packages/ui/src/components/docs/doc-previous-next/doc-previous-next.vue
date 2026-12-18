<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { safeHref } from '../../../utils/safe-href'

  /**
   * The previous / next pair closing a docs page. A side with no destination
   * leaves its half of the row empty, so the remaining link stays on its edge.
   */
  defineOptions({ name: 'DocPreviousNext', inheritAttrs: false })

  /** A neighbouring page. */
  export type DocPreviousNextLink = {
    /** The text of the link: the page title. */
    label: string
    /** The destination. */
    href: string
  }

  export interface DocPreviousNextProps {
    /** The page before this one. */
    previous?: DocPreviousNextLink | null
    /** The page after this one. */
    next?: DocPreviousNextLink | null
    /** Eyebrow over the previous link. Empty uses the locale catalog (`Previous`). */
    previousLabel?: string
    /** Eyebrow over the next link. Empty uses the locale catalog (`Next`). */
    nextLabel?: string
  }

  withDefaults(defineProps<DocPreviousNextProps>(), {
    previous: null,
    next: null,
    previousLabel: '',
    nextLabel: ''
  })

  const emit = defineEmits<{
    /** Fired when either neighbour is activated. */
    navigate: [event: MouseEvent, page: DocPreviousNextLink]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ docPreviousNext: en.docPreviousNext })

  const testId = computed(() => (attrs['data-testid'] as string) ?? 'doc-previous-next')

  const ariaLabel = computed(() => (attrs['aria-label'] as string) ?? t('docPreviousNext.label'))

  const PREVIOUS_CLASS =
    'group -ms-(--spacing-xs) flex flex-col items-start gap-(--spacing-2xs) rounded-(--shape-control) p-(--spacing-xs) no-underline ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)'

  const PREVIOUS_ICON_CLASS =
    'az az-chevron-left size-4 text-label-sm text-(--text-default) transition-[translate] duration-moderate-01 ease-productive-entrance ' +
    'group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100'

  const NEXT_CLASS =
    'group -me-(--spacing-xs) flex flex-col items-end gap-(--spacing-2xs) rounded-(--shape-control) p-(--spacing-xs) no-underline ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)'

  const NEXT_ICON_CLASS =
    'az az-chevron-right size-4 text-label-sm text-(--text-default) transition-[translate] duration-moderate-01 ease-productive-entrance ' +
    'group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100'
</script>

<template>
  <nav
    data-slot="doc-previous-next"
    v-bind="$attrs"
    :data-testid="testId"
    :aria-label="ariaLabel"
    class="flex w-full items-start justify-between gap-(--spacing-md) max-sm:flex-col max-sm:items-stretch max-sm:gap-(--spacing-xs)"
  >
    <a
      v-if="previous"
      :href="safeHref(previous.href) ?? undefined"
      :data-testid="`${testId}__previous`"
      :class="PREVIOUS_CLASS"
      @click="emit('navigate', $event, previous)"
    >
      <span class="ps-5 text-label-sm text-(--text-muted)">{{
        previousLabel || t('docPreviousNext.previous')
      }}</span>
      <span class="flex items-center gap-(--spacing-2xs)">
        <i
          :class="PREVIOUS_ICON_CLASS"
          aria-hidden="true"
        />
        <span class="text-label-md text-(--text-default)">{{ previous.label }}</span>
      </span>
    </a>
    <span
      v-else
      class="max-sm:hidden"
    />
    <a
      v-if="next"
      :href="safeHref(next.href) ?? undefined"
      :data-testid="`${testId}__next`"
      :class="NEXT_CLASS"
      @click="emit('navigate', $event, next)"
    >
      <span class="pe-5 text-label-sm text-(--text-muted)">{{
        nextLabel || t('docPreviousNext.next')
      }}</span>
      <span class="flex items-center gap-(--spacing-2xs)">
        <span class="text-end text-label-md text-(--text-default)">{{ next.label }}</span>
        <i
          :class="NEXT_ICON_CLASS"
          aria-hidden="true"
        />
      </span>
    </a>
    <span
      v-else
      class="max-sm:hidden"
    />
  </nav>
</template>
