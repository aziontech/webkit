<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { directionalIconClass } from '../../../utils/directional-icons'
  import { safeHref } from '../../../utils/safe-href'

  export type LinkSize = 'small' | 'medium' | 'large'
  export type LinkTarget = '_self' | '_blank'

  defineOptions({
    name: 'Link',
    inheritAttrs: false
  })

  export interface LinkProps {
    /** Visible label, the default slot's fallback. Empty uses the locale catalog (`Learn more`). */
    label?: string
    /** Size token. Affects height, gap, and typography. */
    size?: LinkSize
    /** Disables interaction and applies disabled token set. */
    disabled?: boolean
    /** Azion icon class for the trailing icon, reserved for the external-link mark; leave empty and a `_blank` target draws it. */
    icon?: string
    /** Destination URL for the anchor. Empty, or an unsafe URL (javascript, data and other script schemes), renders `#`. */
    href?: string
    /** Link target when navigating. */
    target?: LinkTarget
    /** Renders the link inside running prose: it inherits the size and line height of the text around it, wraps with it and keeps the underline at rest; `size` does not apply. */
    inline?: boolean
  }

  const props = withDefaults(defineProps<LinkProps>(), {
    label: '',
    size: 'large',
    disabled: false,
    icon: '',
    href: '',
    target: '_self',
    inline: false
  })

  const emit = defineEmits<{
    click: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The link text; falls back to `label`, then the locale catalog. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ link: en.link, common: en.common })

  const EXTERNAL_ICON = 'az az-external-link'

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'link')

  const resolvedIcon = computed(() => {
    if (props.icon) return props.icon
    return props.target === '_blank' ? EXTERNAL_ICON : ''
  })

  const resolvedHref = computed(() => (props.disabled ? undefined : (safeHref(props.href) ?? '#')))

  const anchorAttrs = computed(() => ({
    role: props.disabled ? 'link' : undefined,
    target: props.target,
    rel: props.target === '_blank' ? 'noopener noreferrer' : undefined,
    ...attrs,
    'aria-disabled': props.disabled || undefined,
    tabindex: props.disabled ? -1 : undefined,
    'data-disabled': props.disabled || null
  }))

  const onClick = (event: MouseEvent) => {
    if (props.disabled) {
      event.preventDefault()
      return
    }

    emit('click', event)
  }

  const ROOT_CLASS =
    'group relative inline-flex shrink-0 items-center whitespace-nowrap rounded-(--shape-button) text-(--text-link) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none focus-ring-offset ' +
    'data-[size=large]:h-(--height-control-lg) data-[size=large]:min-h-(--height-control-lg) data-[size=large]:text-button-lg data-[size=medium]:h-(--height-control-md) ' +
    'data-[size=medium]:min-h-(--height-control-md) data-[size=medium]:text-button-md ' +
    'data-[size=small]:h-(--height-control-sm) data-[size=small]:min-h-(--height-control-sm) data-[size=small]:text-button-md ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled)!'

  const INLINE_CLASS =
    'text-link motion-reduce:transition-none ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled)!'
</script>

<template>
  <a
    v-if="inline"
    :href="resolvedHref"
    data-slot="link"
    v-bind="anchorAttrs"
    data-inline
    :data-testid="testId"
    :class="INLINE_CLASS"
    @click="onClick"
    ><slot>{{ label || t('link.label') }}</slot
    ><span
      v-if="resolvedIcon"
      aria-hidden="true"
      class="whitespace-nowrap"
      >{{ '\u2060'
      }}<i
        :class="[resolvedIcon, directionalIconClass(resolvedIcon)]"
        class="ms-(--spacing-2xs) inline-block align-[-0.125em] text-[length:inherit] leading-none"
        aria-hidden="true"
        :data-testid="`${testId}__icon`" /></span
    ><span
      v-if="target === '_blank'"
      class="sr-only"
      :data-testid="`${testId}__new-tab`"
      >{{ ` ${t('common.newTab')}` }}</span
    ></a
  >
  <a
    v-else
    :href="resolvedHref"
    data-slot="link"
    v-bind="anchorAttrs"
    :data-size="size"
    :data-testid="testId"
    :class="ROOT_CLASS"
    @click="onClick"
  >
    <span
      class="inline-flex flex-nowrap items-center gap-(--spacing-xs)"
      :data-testid="`${testId}__content`"
    >
      <span
        class="inline leading-none underline-offset-4 group-[:hover:not([data-disabled])]:underline group-focus-visible:underline"
        :data-testid="`${testId}__label`"
      >
        <slot>{{ label || t('link.label') }}</slot
        ><span
          v-if="target === '_blank'"
          class="sr-only"
          :data-testid="`${testId}__new-tab`"
          >{{ ` ${t('common.newTab')}` }}</span
        >
      </span>
      <i
        v-if="resolvedIcon"
        :class="[resolvedIcon, directionalIconClass(resolvedIcon)]"
        class="inline-flex size-(--spacing-sm) shrink-0 items-center justify-center text-[length:inherit] leading-none"
        aria-hidden="true"
        :data-testid="`${testId}__icon`"
      />
    </span>
    <span
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
    />
  </a>
</template>
