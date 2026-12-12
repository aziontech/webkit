<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { logicalCorner, logicalSide } from './lib/logical-edges'

  defineOptions({
    name: 'RegistrationFrame',
    inheritAttrs: false
  })

  /** A single edge of the frame. `start` and `end` follow the text direction. */
  export type RegistrationFrameSide = 'top' | 'end' | 'bottom' | 'start'
  /** A single corner of the frame. `start` and `end` follow the text direction. */
  export type RegistrationFrameCorner = 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'
  /** @deprecated since 6.0, use `start` or `end`. Removed in 7.0. */
  export type RegistrationFrameDeprecatedSide = 'left' | 'right'
  /** @deprecated since 6.0, use `top-start`, `top-end`, `bottom-start` or `bottom-end`. Removed in 7.0. */
  export type RegistrationFrameDeprecatedCorner =
    | 'top-left'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-right'
  /** Any way of naming a set of edges: a keyword, one edge, or an explicit list. */
  export type RegistrationFrameSides =
    | 'all'
    | 'none'
    | 'x'
    | 'y'
    | RegistrationFrameSide
    | RegistrationFrameDeprecatedSide
    | (RegistrationFrameSide | RegistrationFrameDeprecatedSide)[]
  /** Any way of naming a set of corners: a keyword, one corner, or an explicit list. */
  export type RegistrationFrameMarks =
    | 'all'
    | 'none'
    | 'top'
    | 'bottom'
    | 'start'
    | 'end'
    | RegistrationFrameDeprecatedSide
    | RegistrationFrameCorner
    | RegistrationFrameDeprecatedCorner
    | (RegistrationFrameCorner | RegistrationFrameDeprecatedCorner)[]

  export interface RegistrationFrameProps {
    /** Which of the frame's own rules to draw. Takes a keyword (`all`, `none`, `x`, `y`), one side, or a list of sides. */
    borders?: RegistrationFrameSides
    /** Which corner registration squares to draw. Takes a keyword (`all`, `none`, `top`, `bottom`, `start`, `end`), one corner, or a list of corners. */
    marks?: RegistrationFrameMarks
    /** Show the frame's own linear hatch texture behind the content, faded toward the edges. Prefer `texture`'s `lines` kind for a ruled ground; `spacer` composes that instead. */
    hatch?: boolean
    /**
     * Which sides a neighbouring frame already draws, so this one does not draw them again. `true`
     * is shorthand for `top` (a vertical stack); use `start` for a horizontal row, or a list for a
     * grid cell.
     */
    flush?: boolean | RegistrationFrameSides
  }

  const props = withDefaults(defineProps<RegistrationFrameProps>(), {
    borders: 'all',
    marks: 'all',
    hatch: false,
    flush: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'registration-frame'
  })

  function resolveSides(
    prop: string,
    value: boolean | RegistrationFrameSides
  ): Set<RegistrationFrameSide> {
    if (value === true) return new Set<RegistrationFrameSide>(['top'])
    if (value === false || value === 'none') return new Set<RegistrationFrameSide>()
    if (value === 'all') return new Set<RegistrationFrameSide>(['top', 'end', 'bottom', 'start'])
    if (value === 'x') return new Set<RegistrationFrameSide>(['start', 'end'])
    if (value === 'y') return new Set<RegistrationFrameSide>(['top', 'bottom'])
    const list = Array.isArray(value) ? value : [value]
    return new Set<RegistrationFrameSide>(list.map((side) => logicalSide(prop, side)))
  }

  function resolveCorners(value: RegistrationFrameMarks): Set<RegistrationFrameCorner> {
    if (value === 'none') return new Set<RegistrationFrameCorner>()
    if (value === 'all')
      return new Set<RegistrationFrameCorner>([
        'top-start',
        'top-end',
        'bottom-start',
        'bottom-end'
      ])
    if (value === 'top') return new Set<RegistrationFrameCorner>(['top-start', 'top-end'])
    if (value === 'bottom') return new Set<RegistrationFrameCorner>(['bottom-start', 'bottom-end'])
    if (value === 'start' || value === 'left' || value === 'right' || value === 'end') {
      const side = logicalSide('marks', value)
      return new Set<RegistrationFrameCorner>([`top-${side}`, `bottom-${side}`])
    }
    const list = Array.isArray(value) ? value : [value]
    return new Set<RegistrationFrameCorner>(list.map((corner) => logicalCorner('marks', corner)))
  }

  const flushSides = computed(() => resolveSides('flush', props.flush))

  const borderSides = computed(() => {
    const sides = resolveSides('borders', props.borders)
    for (const side of flushSides.value) sides.delete(side)
    return sides
  })

  const markCorners = computed(() => resolveCorners(props.marks))

  const listAttr = (names: Set<string>) => (names.size > 0 ? [...names].join(' ') : 'none')

  const bordersAttr = computed(() => listAttr(borderSides.value))
  const marksAttr = computed(() => listAttr(markCorners.value))
  const flushAttr = computed(() =>
    flushSides.value.size > 0 ? [...flushSides.value].join(' ') : null
  )

  const hatchAttr = computed(() => props.hatch || attrs['data-hatch'] || null)

  const hasCorner = (corner: RegistrationFrameCorner) => markCorners.value.has(corner)

  const MARK_CLASS = 'pointer-events-none absolute z-20 m-1 block size-1.5 bg-(--border-default)'

  const ROOT_CLASS =
    'relative border-(--border-default) ' +
    'data-[borders~=bottom]:border-b data-[borders~=start]:border-s data-[borders~=end]:border-e data-[borders~=top]:border-t ' +
    '[[data-frame-edges]>&]:border-x-0! [[data-frame-edges]>&]:border-t-0!'

  const HATCH_CLASS =
    'pointer-events-none absolute inset-0 ' +
    '[background-image:repeating-linear-gradient(to_right,var(--border-default)_0,var(--border-default)_1px,transparent_1px,transparent_var(--spacing-lg))] ' +
    'mask-[radial-gradient(ellipse_at_center,black_35%,transparent_90%)]'
</script>

<template>
  <div
    data-slot="registration-frame"
    v-bind="$attrs"
    :data-testid="testId"
    :data-borders="bordersAttr"
    :data-marks="marksAttr"
    :data-hatch="hatchAttr"
    :data-flush="flushAttr"
    :class="ROOT_CLASS"
  >
    <div
      v-if="hatch"
      aria-hidden="true"
      :class="HATCH_CLASS"
    />

    <span
      v-if="hasCorner('top-start')"
      aria-hidden="true"
      :class="[MARK_CLASS, 'start-0 top-0 [[data-frame-edges]>*>&]:hidden']"
    />
    <span
      v-if="hasCorner('top-end')"
      aria-hidden="true"
      :class="[MARK_CLASS, 'end-0 top-0 [[data-frame-edges]>*>&]:hidden']"
    />
    <span
      v-if="hasCorner('bottom-start')"
      aria-hidden="true"
      :class="[MARK_CLASS, 'start-0 bottom-0']"
    />
    <span
      v-if="hasCorner('bottom-end')"
      aria-hidden="true"
      :class="[MARK_CLASS, 'end-0 bottom-0']"
    />

    <div class="relative z-10 h-full">
      <slot />
    </div>
  </div>
</template>
