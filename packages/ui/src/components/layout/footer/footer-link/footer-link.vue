<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { safeHref } from '../../../../utils/safe-href'

  defineOptions({
    name: 'FooterLink',
    inheritAttrs: false
  })

  export interface FooterLinkProps {
    /** Destination URL of the link. */
    href: string
  }

  defineProps<FooterLinkProps>()

  defineSlots<{
    /** The link label. */
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'footer-link')

  const ROOT_CLASS =
    'relative inline-flex w-fit items-center gap-(--spacing-xs) pointer-coarse:min-h-11 pointer-coarse:min-w-11 ' +
    'group-data-[variant=console]/footer:pointer-coarse:min-w-0 ' +
    'text-label-sm text-(--text-default) transition-colors duration-moderate-01 ease-productive-entrance outline-none ' +
    'visited:text-(--text-default) hover:text-(--text-muted) active:text-(--text-muted) focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 ' +
    'focus-visible:ring-offset-(--bg-canvas) motion-reduce:transition-none'
</script>

<template>
  <a
    data-slot="footer-link"
    v-bind="$attrs"
    :href="safeHref(href) ?? undefined"
    :data-testid="testId"
    :class="ROOT_CLASS"
  >
    <slot />
    <span
      aria-hidden="true"
      data-slot="touch-target"
      :class="[
        'absolute inset-x-0 inset-y-[min(0rem,calc(50%-12px))] pointer-coarse:hidden',
        'group-data-[variant=console]/footer:pointer-coarse:block',
        'group-data-[variant=console]/footer:pointer-coarse:inset-x-[min(0rem,calc(50%-22px))]',
        'group-data-[variant=console]/footer:pointer-coarse:inset-y-0'
      ]"
    />
  </a>
</template>
