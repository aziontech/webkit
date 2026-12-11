<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import type { SourcesItem } from '../types'
  import SourcesMark from './sources-mark.vue'

  defineOptions({ name: 'SourcesLink', inheritAttrs: false })

  export interface SourcesLinkProps {
    /** Test id of the row. */
    testId: string
    /** The source the row draws: its mark, its title and one line under it. */
    item: SourcesItem
    /** Safe URL of the source; empty draws the row as plain text. */
    href?: string
    /** Where the link opens: `_blank` for a URL that leaves the app, empty for the same tab. */
    target?: string
    /** Line under the title: the snippet, else the site, publisher and date. */
    line?: string
  }

  withDefaults(defineProps<SourcesLinkProps>(), {
    href: '',
    target: '',
    line: ''
  })

  const { t } = useTranslate({ common: en.common })

  const ROW_CLASS =
    'flex min-w-0 items-start gap-(--spacing-xs) rounded-(--shape-control) border-y border-transparent bg-clip-padding px-(--spacing-2xs) py-(--spacing-xs) no-underline forced-colors:border-y-0 ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[link]:hover:bg-(--bg-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--ring-color)'
</script>

<template>
  <component
    :is="href ? 'a' : 'div'"
    :href="href || undefined"
    :target="href && target ? target : undefined"
    :rel="href && target === '_blank' ? 'noopener noreferrer' : undefined"
    :data-link="href ? '' : null"
    :data-testid="testId"
    :class="ROW_CLASS"
  >
    <span class="flex h-lh shrink-0 items-center text-label-md">
      <SourcesMark :item="item" />
    </span>
    <span class="flex min-w-0 flex-1 flex-col">
      <span
        :data-testid="`${testId}__title`"
        class="truncate text-label-md text-(--text-default)"
        >{{ item.title
        }}<span
          v-if="href && target === '_blank'"
          class="sr-only"
          >{{ ` ${t('common.newTab')}` }}</span
        ></span
      ><template v-if="line">{{ ' ' }}</template>
      <span
        v-if="line"
        :data-testid="`${testId}__line`"
        class="truncate text-body-xs text-(--text-muted)"
        >{{ line }}</span
      >
    </span>
  </component>
</template>
