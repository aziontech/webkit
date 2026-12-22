<script setup lang="ts">
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { computed } from 'vue'

  import { frameworkIcon } from './view-card.frameworks'

  export interface ApplicationNameProps {
    /** The application name. */
    name: string
    /** The framework preset the application builds with; empty draws the application glyph. */
    framework?: string
    /** The framework's name, read on hover over its logo. */
    frameworkLabel?: string
    /** The address of the application's page; set, the name is a link to it. */
    href?: string
    /** Draws the glyph in a 32px tile, as the card header does; the list draws the glyph alone. */
    framed?: boolean
  }

  const props = withDefaults(defineProps<ApplicationNameProps>(), {
    framework: '',
    frameworkLabel: '',
    href: '',
    framed: false
  })

  const icon = computed(() => frameworkIcon(props.framework))
</script>

<template>
  <div
    :data-framed="framed || null"
    class="flex min-w-0 items-center gap-(--spacing-xs) text-(--text-default) data-[framed]:gap-(--spacing-sm)"
  >
    <span
      v-if="framed"
      :data-framework="framework || null"
      :title="frameworkLabel || undefined"
      aria-hidden="true"
      class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface-raised) text-(--text-muted)"
    >
      <i
        :class="icon"
        class="text-body-md leading-none"
        aria-hidden="true"
      />
    </span>
    <i
      v-else
      :data-framework="framework || null"
      :class="icon"
      :title="frameworkLabel || undefined"
      class="shrink-0 text-body-lg leading-none text-(--text-muted)"
      aria-hidden="true"
    />
    <div
      v-if="href"
      class="min-w-0 group-hover/card-list-item:[&_a>span[data-link]]:underline"
    >
      <TableCellLink
        :label="name"
        :href="href"
        wrap-lines
      />
    </div>
    <span
      v-else
      dir="auto"
      class="min-w-0 break-words underline-offset-2 group-hover/card-list-item:underline"
      >{{ name }}</span
    >
  </div>
</template>
