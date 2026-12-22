<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { safeHref } from '../../../utils/safe-href'

  /**
   * A navigational tile. It draws no rule and no radius of its own — DocCardGroup
   * frames the set and its 1px gaps rule between cells — but it must paint an
   * opaque surface fill, or the group's rule colour shows through its whole face.
   */
  defineOptions({ name: 'DocCard', inheritAttrs: false })

  export interface DocCardProps {
    /** Card heading. */
    title?: string
    /** Small muted line above the title — who makes the thing, when the title does not say. */
    eyebrow?: string
    /** Azion icon class for the leading glyph. Ignored when the `icon` slot is filled. */
    icon?: string
    /** Destination; when set the whole card becomes the link. */
    href?: string
    /** Where the link opens. */
    target?: '_self' | '_blank'
    /** Fallback copy when the default slot is empty. */
    label?: string
    /** Call-to-action text; when set the card closes on a link row. */
    linkLabel?: string
  }

  const props = withDefaults(defineProps<DocCardProps>(), {
    title: '',
    eyebrow: '',
    icon: '',
    href: '',
    target: '_self',
    label: '',
    linkLabel: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ common: en.common })

  const testId = computed(() => (attrs['data-testid'] as string) ?? 'doc-card')

  const slots = defineSlots<{
    /** Card copy. */
    default(): unknown
    /** The leading mark, when a font glyph will not do. Replaces `icon`. */
    icon(): unknown
    /** Controls at the foot of the card, such as a CopyPromptButton. With them the card is a block and its title is the link, stretched over the rest of the card. */
    actions(): unknown
  }>()

  const isLink = computed(() => safeHref(props.href) !== null)

  const isLinkRoot = () => isLink.value && !slots.actions
  const linkAttrs = computed(() =>
    isLink.value
      ? {
          href: props.href,
          target: props.target,
          rel: props.target === '_blank' ? 'noopener noreferrer' : undefined
        }
      : {}
  )

  const isExternal = computed(
    () => props.target === '_blank' || /^(https?:)?\/\/|^mailto:/.test(props.href)
  )

  const ROOT_CLASS =
    'group relative flex h-full flex-col bg-(--bg-surface) p-(--spacing-xl) no-underline transition-colors duration-moderate-01 ease-productive-entrance ' +
    'in-data-[columns=3]:lg:p-(--spacing-lg) in-data-[columns=3]:lg:pe-(--spacing-8) in-data-[columns=4]:lg:p-(--spacing-lg) in-data-[columns=4]:lg:pe-(--spacing-8) ' +
    'hover:bg-(--bg-hover) focus-visible:z-10 focus-ring-inset has-[[data-stretched]:focus-visible]:z-10 ' +
    'has-[[data-stretched]:focus-visible]:outline-2 has-[[data-stretched]:focus-visible]:-outline-offset-2 has-[[data-stretched]:focus-visible]:outline-(--ring-color) motion-reduce:transition-none'

  const ICON_CLASS =
    'mb-(--spacing-md) size-6 text-(length:--size-6) leading-none text-(--text-muted) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance group-hover:text-(--primary) motion-reduce:transition-none'

  const LINK_GLYPH_CLASS =
    'az absolute end-(--spacing-md) top-(--spacing-md) text-body-xs ' +
    'text-(--text-muted) transition-transform duration-moderate-02 ease-expressive-entrance group-hover:text-(--text-link) motion-reduce:transition-none'
</script>

<template>
  <component
    :is="isLinkRoot() ? 'a' : 'div'"
    data-slot="doc-card"
    v-bind="{ ...$attrs, ...(isLinkRoot() ? linkAttrs : {}) }"
    :data-testid="testId"
    data-doc-chrome
    :class="ROOT_CLASS"
  >
    <span
      v-if="$slots['icon']"
      class="mb-(--spacing-md) flex size-6 items-center [&>svg]:size-6"
    >
      <slot name="icon" />
    </span>
    <i
      v-else-if="icon"
      :class="[ICON_CLASS, icon]"
      aria-hidden="true"
    />
    <span
      v-if="eyebrow"
      class="text-overline-sm text-(--text-muted)"
      >{{ eyebrow }}</span
    >
    <component
      :is="isLink && !isLinkRoot() ? 'a' : 'span'"
      v-bind="isLinkRoot() ? {} : linkAttrs"
      :data-testid="`${testId}__title`"
      :data-stretched="(isLink && !isLinkRoot()) || undefined"
      class="text-heading-xs text-(--text-default) no-underline outline-none data-[stretched]:after:absolute data-[stretched]:after:inset-0 data-[stretched]:after:content-['']"
      >{{ title
      }}<span
        v-if="isLink && target === '_blank'"
        class="sr-only"
        >{{ ` ${t('common.newTab')}` }}</span
      ></component
    >
    <span
      v-if="$slots['default'] || label"
      class="mt-(--spacing-2xs) text-body-sm text-wrap text-(--text-muted) [&>*:first-child]:pt-0! [&_p]:text-body-sm! [&_p]:text-wrap"
    >
      <slot>{{ label }}</slot>
    </span>
    <span
      v-if="linkLabel"
      class="mt-auto flex items-center gap-(--spacing-2xs) pt-(--spacing-sm) text-label-md text-(--text-link)"
    >
      {{ linkLabel }}
      <i
        :class="
          isExternal
            ? 'az-arrow-up-right rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5'
            : 'az-chevron-right group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5'
        "
        class="az text-body-xs transition-transform duration-moderate-02 ease-expressive-entrance motion-reduce:transition-none"
        aria-hidden="true"
      />
    </span>
    <i
      v-else-if="isLink"
      :data-testid="`${testId}__link-glyph`"
      :class="[
        LINK_GLYPH_CLASS,
        isExternal
          ? 'az-arrow-up-right rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5'
          : 'az-chevron-right group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5'
      ]"
      aria-hidden="true"
    />
    <div
      v-if="$slots['actions']"
      :data-testid="`${testId}__actions`"
      class="relative z-1 flex flex-wrap items-center gap-(--spacing-sm) self-start pt-(--spacing-md)"
    >
      <slot name="actions" />
    </div>
  </component>
</template>
