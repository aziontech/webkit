<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { safeHref } from '../../../../utils/safe-href'

  defineOptions({
    name: 'FlowDiagramTitle',
    inheritAttrs: false
  })

  export interface FlowDiagramTitleProps {
    /** Links the title to the resource page; an open glyph follows it. */
    href?: string
  }

  withDefaults(defineProps<FlowDiagramTitleProps>(), {
    href: ''
  })

  defineSlots<{
    /** The title text. */
    default(): unknown
    /** Controls at the end of the title row, such as an add or bind button. */
    actions(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'flow-diagram-title'
  )

  const LINK_CLASS =
    'group/link relative inline-flex min-w-0 items-center gap-(--spacing-2xs) rounded-(--shape-control) text-label-md text-(--text-default) outline-none ' +
    'focus-ring'
</script>

<template>
  <div
    v-bind="$attrs"
    data-slot="flow-diagram-title"
    :data-testid="testId"
    class="flex min-h-11 min-w-0 items-center gap-(--spacing-xs) px-(--spacing-md) pt-(--spacing-2xs) pb-(--spacing-sm)"
  >
    <a
      v-if="safeHref(href)"
      :href="safeHref(href) ?? undefined"
      :data-testid="`${testId}__link`"
      :class="LINK_CLASS"
    >
      <span
        dir="auto"
        class="min-w-0 truncate underline-offset-2 group-hover/link:underline [text-align:-webkit-match-parent] [text-align:match-parent]"
        ><slot
      /></span>
      <i
        class="az az-external-link shrink-0 text-body-xs leading-none"
        aria-hidden="true"
      />
      <span
        aria-hidden="true"
        data-slot="touch-target"
        class="absolute inset-[min(0rem,calc(50%-12px))] pointer-coarse:inset-[min(0rem,calc(50%-22px))]"
      />
    </a>
    <span
      v-else
      dir="auto"
      class="min-w-0 truncate text-label-md text-(--text-default) [text-align:-webkit-match-parent] [text-align:match-parent]"
      ><slot
    /></span>
    <span
      v-if="$slots['actions']"
      data-slot="flow-diagram-title-actions"
      :data-testid="`${testId}__actions`"
      class="ms-auto flex empty:hidden shrink-0 items-center gap-(--spacing-2xs)"
    >
      <slot name="actions" />
    </span>
  </div>
</template>
