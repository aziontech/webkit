<script setup lang="ts">
  import { computed, mergeProps, useAttrs, useSlots } from 'vue'

  import { countRenderedNodes } from '../../../utils/rendered-content'

  defineOptions({
    name: 'CardGrid',
    inheritAttrs: false
  })

  /** Register of the grid. */
  export type CardGridVariant = 'gap' | 'divider' | 'frame'
  /** Column count at the large breakpoint. */
  export type CardGridColumns = 2 | 3 | 4 | 5
  /** Column count below the small breakpoint. */
  export type CardGridMobileColumns = 1 | 2
  /** Weight of the hairline rules. */
  export type CardGridDividerColor = 'default' | 'muted'
  /** How the cells fill the rows. */
  export type CardGridLayout = 'balanced' | 'fixed'

  export interface CardGridProps {
    /** Register of the grid: gutters between self-contained cards, hairline rules drawn by the gaps, or framed cells that draw their own rules and marks. */
    variant?: CardGridVariant
    /** How many columns the grid fans out to at the large breakpoint. */
    columns?: CardGridColumns
    /** How many columns the grid holds below the small breakpoint. */
    mobileColumns?: CardGridMobileColumns
    /** Weight of the hairline rules in the `divider` register. */
    dividerColor?: CardGridDividerColor
    /**
     * In the `frame` register, the surrounding frame already draws the grid's outer rules: the
     * grid drops its own top and left ones and lays its right and bottom ones onto the frame's, so
     * a framed column keeps one hairline per edge.
     */
    flush?: boolean
    /**
     * How the cells fill the rows: `balanced` picks the narrowest track count that keeps the
     * fewest rows `columns` allows, so a count that splits evenly fills every row (2 → halves, 4 →
     * 2 × 2), and a short last row keeps the track width with its trailing tracks left empty, as
     * azion.com does (5 → 3 + 2, 7 → 3 + 3 + 1); `fixed` keeps a strict `columns`-wide grid
     * whatever the count.
     */
    layout?: CardGridLayout
  }

  const props = withDefaults(defineProps<CardGridProps>(), {
    variant: 'gap',
    columns: 3,
    mobileColumns: 1,
    dividerColor: 'default',
    flush: false,
    layout: 'balanced'
  })

  defineSlots<{
    /** The cells, in reading order. In the `frame` register they are CardGrid.Cell elements; in the `divider` register each cell fills its own background. */
    default?(): unknown
  }>()

  const attrs = useAttrs()
  const slots = useSlots()
  const testId = computed(() => (attrs['data-testid'] as string) ?? 'card-grid')

  const tracks = (count: number, max: number) => {
    if (props.layout !== 'balanced') return max
    const cells = Math.max(count, 1)
    return Math.ceil(cells / Math.ceil(cells / max))
  }

  const gridAttrs = () => {
    const count = countRenderedNodes(slots['default']?.() ?? [])
    const fillsTrailing = props.variant === 'divider' && props.layout === 'balanced' && count > 0
    const style: Record<string, string | number> = {}
    const breakpoints = {
      base: props.mobileColumns,
      sm: Math.min(props.columns, 2),
      lg: props.columns
    }
    for (const [name, max] of Object.entries(breakpoints)) {
      const width = tracks(count, max)
      style[`--card-grid-columns-${name}`] = width
      if (!fillsTrailing) continue
      const rest = (width - (count % width)) % width
      style[`--card-grid-rest-${name}`] = Math.max(rest, 1)
      style[`--card-grid-fill-${name}`] = rest > 0 ? 'block' : 'none'
    }
    return {
      'data-count': count,
      'data-filled': count > 0 || null,
      'data-fill-trailing': fillsTrailing || null,
      style
    }
  }

  const ROOT_CLASS =
    'grid grid-cols-[repeat(var(--card-grid-columns),minmax(0,1fr))] [--card-grid-columns:var(--card-grid-columns-base)] ' +
    'sm:[--card-grid-columns:var(--card-grid-columns-sm)] lg:[--card-grid-columns:var(--card-grid-columns-lg)] [&>*]:h-auto [&>*]:min-w-0 ' +
    'data-[fill-trailing]:[--card-grid-rest:var(--card-grid-rest-base)] data-[fill-trailing]:sm:[--card-grid-rest:var(--card-grid-rest-sm)] ' +
    'data-[fill-trailing]:lg:[--card-grid-rest:var(--card-grid-rest-lg)] data-[fill-trailing]:[--card-grid-fill:var(--card-grid-fill-base)] ' +
    'data-[fill-trailing]:sm:[--card-grid-fill:var(--card-grid-fill-sm)] data-[fill-trailing]:lg:[--card-grid-fill:var(--card-grid-fill-lg)] ' +
    "data-[fill-trailing]:after:[display:var(--card-grid-fill)] data-[fill-trailing]:after:bg-(--bg-canvas) data-[fill-trailing]:after:content-[''] " +
    'data-[fill-trailing]:after:[grid-column:span_var(--card-grid-rest)/span_var(--card-grid-rest)] ' +
    'data-[variant=gap]:gap-(--spacing-md) data-[variant=divider]:gap-px data-[variant=divider]:data-[divider-color=default]:bg-(--border-default) ' +
    'data-[variant=divider]:data-[divider-color=muted]:bg-(--border-muted) data-[variant=frame]:border-(--border-default) data-[variant=frame]:data-[filled]:data-[flush=false]:border-s ' +
    'data-[variant=frame]:data-[filled]:data-[flush=false]:border-t data-[variant=frame]:data-[flush=true]:-mb-px data-[variant=frame]:data-[flush=true]:-me-px'
</script>

<template>
  <div
    data-slot="card-grid"
    v-bind="mergeProps($attrs, gridAttrs())"
    :data-testid="testId"
    :data-variant="variant"
    :data-columns="columns"
    :data-mobile-columns="mobileColumns"
    :data-divider-color="dividerColor"
    :data-flush="flush"
    :data-layout="layout"
    :class="ROOT_CLASS"
  >
    <slot />
  </div>
</template>
