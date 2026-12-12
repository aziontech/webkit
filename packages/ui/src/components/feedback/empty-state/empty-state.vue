<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import type { Severity } from '../../../utils/severity'

  export type EmptyStateSize = 'small' | 'medium'
  /** Tone of the block: neutral for no data, danger for a load that failed. */
  export type EmptyStateSeverity = Extract<Severity, 'neutral' | 'danger'>
  /** Heading level of the title, one below the section the empty state sits in. */
  export type EmptyStateHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

  defineOptions({
    name: 'EmptyState',
    inheritAttrs: false
  })

  export interface EmptyStateProps {
    /** Primary heading announcing the empty resource. */
    title: string
    /** Supporting body copy below the title. */
    description?: string
    /** Azion icon class for the standardized adornment (e.g. `az az-inbox`). When set, renders a size-scaled featured-icon tile; when empty and the `icon` slot is unused, no adornment renders. */
    icon?: string
    /**
     * Size token; scales the whole block on one harmonic ramp — the adornment size, the title and
     * description typography, the surrounding padding, and the gaps between adornment, text, and
     * actions all step up together.
     */
    size?: EmptyStateSize
    /** When true, wraps the content in a bordered surface card; otherwise renders on a transparent background. */
    bordered?: boolean
    /** Tone: neutral for an empty result, danger for a failed load, which marks the icon and title and is announced as an alert. */
    severity?: EmptyStateSeverity
    /** Heading level of the title: 2 under the page heading, 3 inside a section or card with its own h2. */
    headingLevel?: EmptyStateHeadingLevel
  }

  const props = withDefaults(defineProps<EmptyStateProps>(), {
    description: '',
    icon: '',
    size: 'medium',
    bordered: false,
    severity: 'neutral',
    headingLevel: 2
  })

  defineSlots<{
    icon(): unknown
    actions(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'empty-state')

  const role = computed(() => {
    const own = attrs['role']
    if (typeof own === 'string' && own) return own
    return props.severity === 'danger' ? 'alert' : 'status'
  })

  const ROOT_CLASS =
    'flex w-full flex-col items-center justify-center text-center ' +
    'data-[bordered]:rounded-(--shape-button) data-[bordered]:border data-[bordered]:border-dashed data-[bordered]:border-[length:var(--border-width-default,1px)] ' +
    'data-[bordered]:border-(--border-default) data-[bordered]:bg-(--bg-surface) ' +
    'data-[size=small]:gap-(--spacing-md) data-[size=small]:px-(--spacing-lg) data-[size=small]:py-(--spacing-xl) ' +
    'data-[size=medium]:gap-(--spacing-xl) data-[size=medium]:px-(--spacing-xl) data-[size=medium]:py-(--spacing-xl)'

  const ICON_HALO_OUTER_CLASS =
    'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-5 ' +
    'group-data-[size=small]:size-12 group-data-[size=medium]:size-14'

  const ICON_HALO_INNER_CLASS =
    'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-10 ' +
    'group-data-[size=small]:size-10 group-data-[size=medium]:size-12'

  const ICON_TILE_CLASS =
    'relative flex items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) ' +
    'group-data-[size=small]:size-8 group-data-[size=medium]:size-10'

  const TITLE_CLASS =
    'text-(--text-default) data-[severity=danger]:text-(--text-danger) data-[size=small]:text-heading-2xs data-[size=medium]:text-heading-sm ' +
    'in-data-[type-set=console]:data-[size=small]:text-title-sm in-data-[type-set=console]:data-[size=medium]:text-title-md'
</script>

<template>
  <div
    data-slot="empty-state"
    v-bind="$attrs"
    :role="role"
    :data-testid="testId"
    :data-size="size"
    :data-severity="severity"
    :data-bordered="bordered || null"
    :class="ROOT_CLASS"
  >
    <div
      v-if="$slots['icon'] || icon"
      :data-testid="`${testId}__icon`"
      :data-size="size"
      :data-severity="severity"
      aria-hidden="true"
      class="group flex items-center justify-center"
    >
      <slot name="icon">
        <span
          class="relative flex items-center justify-center group-data-[size=small]:size-8 group-data-[size=medium]:size-10"
        >
          <span :class="ICON_HALO_OUTER_CLASS" />
          <span :class="ICON_HALO_INNER_CLASS" />
          <span :class="ICON_TILE_CLASS">
            <i
              :class="icon"
              class="leading-none text-(--text-default) group-data-[severity=danger]:text-(--danger-mark) group-data-[size=small]:text-label-md group-data-[size=medium]:text-label-lg"
            />
          </span>
        </span>
      </slot>
    </div>
    <div class="flex max-w-(--container-xl) flex-col items-center gap-(--spacing-xs)">
      <component
        :is="`h${headingLevel}`"
        :data-testid="`${testId}__title`"
        :data-size="size"
        :data-severity="severity"
        :class="TITLE_CLASS"
      >
        {{ title }}
      </component>
      <p
        v-if="description"
        :data-testid="`${testId}__description`"
        :data-size="size"
        class="text-(--text-muted) data-[size=small]:text-body-xs data-[size=medium]:text-body-sm"
      >
        {{ description }}
      </p>
    </div>
    <div
      v-if="$slots['actions']"
      :data-testid="`${testId}__actions`"
      class="flex max-w-full flex-col items-center gap-(--spacing-xs)"
    >
      <slot name="actions" />
    </div>
  </div>
</template>
