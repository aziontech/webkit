<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  /** Heading scale of the page title: small for detail tabs and settings sub-pages, medium for first-level pages, large for a creation hub headline or the card of a sign-in screen. */
  export type PageHeaderSize = 'small' | 'medium' | 'large'

  /** Level of the title heading: 1 for the page's h1, 2 for a tab heading under the page's own h1. */
  export type PageHeaderHeadingLevel = 1 | 2

  defineOptions({
    name: 'PageHeader',
    inheritAttrs: false
  })

  export interface PageHeaderProps {
    /** The page title, rendered as the page h1. */
    title: string
    /** One sentence under the title that says what the page is for. */
    description?: string
    /** Heading scale of the title. */
    size?: PageHeaderSize
    /** Id set on the h1, so a landmark or form can name itself with aria-labelledby. */
    titleId?: string
    /** Level of the title heading: 1 for the page's h1, 2 for the heading of a tab under the page's own h1. */
    headingLevel?: PageHeaderHeadingLevel
  }

  withDefaults(defineProps<PageHeaderProps>(), {
    description: '',
    size: 'medium',
    titleId: '',
    headingLevel: 1
  })

  defineSlots<{
    /** Rich description content (links, inline buttons); replaces the description prop. */
    description(): unknown
    /** The actions the page owns, Documentation first and the create action on the outer edge. */
    actions(): unknown
    /** The trail back to the parent pages, above the title row. */
    breadcrumbs(): unknown
    /** A decorative leading glyph or square avatar before the title. */
    icon(): unknown
    /** Short facts beside the title, such as a status tag. */
    meta(): unknown
    /** The tabs of the page's sections, across the full width under the header. */
    tabs(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'page-header')
</script>

<template>
  <header
    data-slot="page-header"
    v-bind="$attrs"
    :data-testid="testId"
    :data-size="size"
    class="@container/page-header flex flex-wrap items-start justify-between gap-(--spacing-md)"
  >
    <div
      v-if="$slots['breadcrumbs']"
      :data-testid="`${testId}__breadcrumbs`"
      class="flex min-w-0 basis-full"
    >
      <slot name="breadcrumbs" />
    </div>
    <div class="flex min-w-0 grow flex-col gap-(--spacing-2xs)">
      <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
        <span
          v-if="$slots['icon']"
          :data-testid="`${testId}__icon`"
          aria-hidden="true"
          class="inline-flex shrink-0 items-center text-title-md text-(--text-muted)"
        >
          <slot name="icon" />
        </span>
        <component
          :is="headingLevel === 2 ? 'h2' : 'h1'"
          :id="titleId || undefined"
          :data-testid="`${testId}__title`"
          :data-size="size"
          :data-nested="$slots['breadcrumbs'] || size === 'small' ? '' : null"
          :data-heading-level="headingLevel"
          :tabindex="headingLevel === 2 ? undefined : -1"
          class="outline-none text-balance text-(--text-default) text-title-md md:data-[size=large]:text-title-lg data-[nested]:text-title-nested"
        >
          {{ title }}
        </component>
        <div
          v-if="$slots['meta']"
          :data-testid="`${testId}__meta`"
          class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)"
        >
          <slot name="meta" />
        </div>
      </div>
      <p
        v-if="$slots['description'] || description"
        :data-testid="`${testId}__description`"
        class="text-pretty text-body-sm text-(--text-muted)"
      >
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
    <div
      v-if="$slots['actions']"
      :data-testid="`${testId}__actions`"
      class="flex w-full shrink-0 flex-wrap items-center gap-(--spacing-sm) @md/page-header:w-auto @md/page-header:max-w-full @max-md/page-header:*:w-full"
    >
      <slot name="actions" />
    </div>
    <div
      v-if="$slots['tabs']"
      :data-testid="`${testId}__tabs`"
      class="min-w-0 basis-full"
    >
      <slot name="tabs" />
    </div>
  </header>
</template>
