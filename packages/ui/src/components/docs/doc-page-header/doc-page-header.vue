<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useLocale } from '../../../composables/use-locale'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import Separator from '../../layout/separator/separator.vue'
  import type { BreadcrumbItemData } from '../../navigation/breadcrumb/breadcrumb.vue'
  import Breadcrumb from '../../navigation/breadcrumb/breadcrumb.vue'
  import { LazyTooltip } from '../../overlay/tooltip/lib/lazy-tooltip'
  import DocPageHeaderTitle from './parts/doc-page-header-title.vue'

  defineOptions({ name: 'DocPageHeader', inheritAttrs: false })

  export type { BreadcrumbItemData }

  /** One control on the meta line. */
  export type DocPageHeaderAction = {
    /** The control's words. Two or three; the sentence goes in `tip`. */
    label: string
    /** Azion icon class for the leading glyph. */
    icon?: string
    /** Destination. With it the control is a real anchor, without it a button. */
    href?: string
    /** Where the link opens, when there is one. */
    target?: '_blank' | '_self'
    /** Identity handed back with the event, so one handler can switch on it. */
    value?: string
    /** The sentence the label has no room for, shown on hover and on focus. */
    tip?: string
  }

  export interface DocPageHeaderProps {
    /** The page title. */
    title?: string
    /** The deck under the title; plain-text fallback for the description slot. */
    description?: string
    /** Ancestor trail, current page last. */
    breadcrumbs?: BreadcrumbItemData[]
    /** When the page's content last changed. ISO date, or a ready-made string. */
    lastUpdated?: string
    /** The controls on the meta line, in reading order. */
    metaActions?: DocPageHeaderAction[]
  }

  const props = withDefaults(defineProps<DocPageHeaderProps>(), {
    title: '',
    description: '',
    breadcrumbs: () => [],
    lastUpdated: '',
    metaActions: () => []
  })

  const emit = defineEmits<{
    /** A meta-line control was activated; a link's default navigation is the consumer's to keep or prevent. */
    'action-click': [event: MouseEvent, item: DocPageHeaderAction]
  }>()

  defineSlots<{
    /** The trail; replaces the built-in breadcrumb. */
    breadcrumbs(): unknown
    /** The page's name; replaces the built-in `h1`, for a title that is more than a string. */
    title(): unknown
    /** A short fact beside the name, such as a Preview tag; it sits outside the title scroller, so it never scrolls away. */
    'title-trailing'(): unknown
    /** A control on the title's line (a DocPager); filled, the title keeps one line beside it at every width. Empty by default; the meta line carries the page's actions. */
    actions(): unknown
    /** Rich deck content such as a link or an inline command in code; the description prop is its plain-text fallback. */
    description(): unknown
    /** Rows between the deck and the meta line — a page's own facts, tags or references. */
    details(): unknown
  }>()

  const attrs = useAttrs()
  const { t, formatDate } = useLocale({ docPageHeader: en.docPageHeader, common: en.common })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'doc-page-header'
  })

  const ACTIONS_CLASS =
    'contents max-md:flex max-md:w-full max-md:flex-wrap max-md:items-center max-md:gap-(--spacing-2xs) ' +
    'pointer-coarse:gap-y-(--spacing-md) max-md:-ms-(--spacing-xs) max-md:[[data-undated]>&]:ms-0'

  const DECK_CLASS =
    'm-0 text-body-md text-(--text-default) [&_code]:rounded-(--shape-control) [&_code]:inset-ring [&_code]:inset-ring-(--border-default) ' +
    '[&_code]:forced-colors:border [&_code]:bg-(--bg-hover) [&_code]:px-(--spacing-2xs) [&_code]:text-label-code-md [&_code]:text-(--text-default) ' +
    '[&_code]:wrap-anywhere [&_code]:box-decoration-clone'

  const crumbs = computed(() =>
    props.breadcrumbs.map((crumb, position) => ({
      label: crumb.label,
      href: crumb.href,
      active: position === props.breadcrumbs.length - 1
    }))
  )

  const isoDate = computed(() => /^\d{4}-\d{2}-\d{2}$/.test(props.lastUpdated.trim()))

  const updatedLabel = computed(() => {
    const raw = props.lastUpdated.trim()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
    const parsed = new Date(`${raw}T00:00:00Z`)
    if (Number.isNaN(parsed.getTime())) return raw
    return formatDate(parsed, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    })
  })
</script>

<template>
  <header
    data-slot="doc-page-header"
    v-bind="$attrs"
    :data-testid="testId"
    class="flex w-full flex-col gap-(--spacing-lg) border-b border-(--border-default) pb-(--spacing-lg)"
  >
    <slot name="breadcrumbs">
      <Breadcrumb
        v-if="crumbs.length"
        :items="crumbs"
      />
    </slot>
    <div
      v-if="$slots['actions']"
      class="flex items-center gap-(--spacing-sm)"
    >
      <DocPageHeaderTitle
        :title="title"
        :test-id="testId"
      >
        <slot name="title">
          <h1 class="m-0 text-heading-2xl text-(--text-default) sm:text-heading-xl">
            {{ title }}
          </h1>
        </slot>
      </DocPageHeaderTitle>
      <div
        v-if="$slots['title-trailing']"
        :data-testid="`${testId}__title-trailing`"
        class="flex shrink-0 items-center"
      >
        <slot name="title-trailing" />
      </div>
      <div class="ms-auto flex shrink-0 items-center ps-(--spacing-2xs)">
        <slot name="actions" />
      </div>
    </div>
    <div
      v-else
      :data-trailing="$slots['title-trailing'] ? '' : null"
      class="flex flex-col items-start gap-(--spacing-sm) data-[trailing]:flex-row data-[trailing]:flex-wrap data-[trailing]:items-center"
    >
      <slot name="title">
        <h1
          class="m-0 w-full min-w-0 text-heading-2xl text-(--text-default) sm:text-heading-xl [[data-trailing]>&]:w-auto"
        >
          {{ title }}
        </h1>
      </slot>
      <div
        v-if="$slots['title-trailing']"
        :data-testid="`${testId}__title-trailing`"
        class="flex shrink-0 items-center"
      >
        <slot name="title-trailing" />
      </div>
    </div>
    <p
      v-if="$slots['description'] || description"
      :data-testid="`${testId}__description`"
      :class="DECK_CLASS"
    >
      <slot name="description">{{ description }}</slot>
    </p>
    <slot name="details" />
    <div
      v-if="updatedLabel || metaActions.length"
      :data-undated="updatedLabel ? null : ''"
      class="flex flex-wrap items-center gap-(--spacing-2xs) data-[undated]:-ms-(--spacing-xs)"
    >
      <p
        v-if="updatedLabel"
        class="m-0 flex items-center gap-(--spacing-2xs) text-label-sm text-(--text-muted) max-md:w-full md:pe-(--spacing-xs)"
      >
        <i
          class="az az-history shrink-0 text-label-sm leading-none"
          aria-hidden="true"
        />
        <span v-if="isoDate">
          {{ t('docPageHeader.lastUpdated') }}
          <time :datetime="lastUpdated.trim()">{{ updatedLabel }}</time>
        </span>
        <span v-else>{{ updatedLabel }}</span>
      </p>
      <div
        v-if="metaActions.length"
        :class="ACTIONS_CLASS"
      >
        <template
          v-for="(action, index) in metaActions"
          :key="action.value ?? action.label"
        >
          <span
            v-if="updatedLabel || index > 0"
            aria-hidden="true"
            class="mx-(--spacing-2xs) hidden h-4 items-center md:flex"
          >
            <Separator orientation="vertical" />
          </span>
          <LazyTooltip :content="action.tip ?? ''">
            <Button
              variant="ghost"
              size="small"
              :label="action.label"
              :icon="action.icon ?? ''"
              :href="action.href ?? ''"
              :target="action.target ?? '_self'"
              :aria-label="
                action.target === '_blank' ? `${action.label} ${t('common.newTab')}` : undefined
              "
              @click="(event) => emit('action-click', event, action)"
            >
              {{ action.label
              }}<i
                v-if="action.target === '_blank'"
                class="az az-arrow-up-right ms-(--spacing-2xs) text-label-sm leading-none rtl:-scale-x-100"
                aria-hidden="true"
              />
            </Button>
          </LazyTooltip>
        </template>
      </div>
    </div>
  </header>
</template>
