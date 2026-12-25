<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  defineOptions({
    name: 'LinkDirectory',
    inheritAttrs: false
  })

  /** How many columns the directory fans out to at the large breakpoint. */
  export type LinkDirectoryColumns = 2 | 3 | 4
  /** How many columns the directory holds below the small breakpoint. */
  export type LinkDirectoryMobileColumns = 1 | 2

  export interface LinkDirectoryProps {
    /** Accessible name for the navigation landmark; a page carrying more than one needs each of them named. */
    ariaLabel?: string
    /** How many columns the directory fans out to at the large breakpoint. */
    columns?: LinkDirectoryColumns
    /** How many columns the directory holds below the small breakpoint. */
    mobileColumns?: LinkDirectoryMobileColumns
  }

  withDefaults(defineProps<LinkDirectoryProps>(), {
    ariaLabel: '',
    columns: 4,
    mobileColumns: 1
  })

  defineSlots<{
    /** The columns, composed as `LinkDirectory.Column` elements in reading order. */
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'link-directory')

  const ROOT_CLASS =
    'grid gap-px bg-(--border-default) ' +
    'data-[mobile-columns=1]:grid-cols-1 data-[mobile-columns=2]:grid-cols-2 ' +
    'data-[columns=2]:sm:grid-cols-2 data-[columns=3]:sm:grid-cols-2 data-[columns=3]:lg:grid-cols-3 data-[columns=4]:sm:grid-cols-2 data-[columns=4]:lg:grid-cols-4 ' +
    'data-[mobile-columns=2]:[&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2 ' +
    'data-[columns=3]:lg:[&>*:last-child:nth-child(odd)]:col-span-1 data-[columns=4]:lg:[&>*:last-child:nth-child(odd)]:col-span-1 ' +
    'after:hidden after:bg-(--bg-canvas) ' +
    'data-[columns=3]:lg:has-[>:last-child:not(:nth-child(3n))]:after:block data-[columns=3]:lg:has-[>:last-child:nth-child(3n+1)]:after:col-span-2 ' +
    'data-[columns=4]:lg:has-[>:last-child:not(:nth-child(4n))]:after:block data-[columns=4]:lg:has-[>:last-child:nth-child(4n+1)]:after:col-span-3 ' +
    'data-[columns=4]:lg:has-[>:last-child:nth-child(4n+2)]:after:col-span-2'
</script>

<template>
  <nav
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="link-directory"
    :data-columns="columns"
    :data-mobile-columns="mobileColumns"
    :aria-label="ariaLabel || undefined"
    :class="ROOT_CLASS"
  >
    <slot />
  </nav>
</template>
