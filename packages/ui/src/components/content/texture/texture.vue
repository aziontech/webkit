<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  defineOptions({
    name: 'Texture',
    inheritAttrs: false
  })

  /** Which texture to paint. */
  export type TextureVariant = 'dots' | 'grid' | 'lines' | 'dither' | 'pixelate' | 'none'

  /** Pitch step; each texture sets its own measured geometry per step. */
  export type TextureSize = 'small' | 'medium' | 'large'

  /** Axis the layer fades out along, so it meets content without a hard edge. */
  export type TextureFade = 'none' | 'top' | 'bottom' | 'left' | 'right' | 'edges' | 'vignette'

  export interface TextureProps {
    /** Which texture to paint; `none` renders the layer with no texture at all. */
    variant?: TextureVariant
    /** Pitch of the tiling — how far apart the cells sit. */
    size?: TextureSize
    /** Fades the layer out along an axis so it meets content without a hard edge. */
    fade?: TextureFade
  }

  const props = withDefaults(defineProps<TextureProps>(), {
    variant: 'dots',
    size: 'medium',
    fade: 'none'
  })

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'texture')

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ]

  const ditherPlanes = BAYER.flatMap((row, y) => row.map((rank, x) => ({ rank, x, y })))

  const isDither = computed(() => props.variant === 'dither')
  const isPixelate = computed(() => props.variant === 'pixelate')

  const ROOT_CLASS =
    'pointer-events-none absolute inset-0 z-0 overflow-hidden ' +
    '[:has([data-plain-ground]:not([data-opaque]_[data-plain-ground]))>&]:hidden ' +
    'data-[fade=bottom]:[mask-image:linear-gradient(to_bottom,var(--texture-fade-lead,black)_0,black_var(--texture-fade-start,16%),transparent_var(--texture-fade-end,55%))] ' +
    'data-[fade=top]:[mask-image:linear-gradient(to_top,var(--texture-fade-lead,black)_0,black_var(--texture-fade-start,16%),transparent_var(--texture-fade-end,55%))] ' +
    'data-[fade=left]:[mask-image:linear-gradient(to_left,black_0,black_var(--texture-fade-start,16%),transparent_var(--texture-fade-end,55%))] ' +
    'data-[fade=right]:[mask-image:linear-gradient(to_right,black_0,black_var(--texture-fade-start,16%),transparent_var(--texture-fade-end,55%))] ' +
    'data-[fade=edges]:[mask-image:linear-gradient(to_right,transparent_0,black_var(--texture-fade-start,12%),black_calc(100%-var(--texture-fade-start,12%)),transparent_100%)] ' +
    'data-[fade=vignette]:[mask-image:radial-gradient(closest-side,black_var(--texture-fade-start,40%),transparent_var(--texture-fade-end,100%))] data-[fade=bottom]:[mask-mode:alpha] ' +
    'data-[fade=top]:[mask-mode:alpha] data-[fade=left]:[mask-mode:alpha] data-[fade=right]:[mask-mode:alpha] data-[fade=edges]:[mask-mode:alpha] data-[fade=vignette]:[mask-mode:alpha] ' +
    '[--texture-scale:1] ' +
    'data-[size=large]:[--texture-scale:2] data-[size=small]:[--texture-scale:0.5] ' +
    'data-[variant=dither]:[--texture-cell:calc(6px*var(--texture-scale))] data-[variant=dither]:[--texture-pitch:calc(24px*var(--texture-scale))] ' +
    'data-[variant=dots]:[--texture-dot-ink:color-mix(in_srgb,var(--text-default)_30%,transparent)] data-[variant=dots]:data-[size=small]:[--texture-cell:2px] ' +
    'data-[variant=dots]:data-[size=small]:[--texture-pitch:14px] data-[variant=dots]:data-[size=medium]:[--texture-cell:3px] ' +
    'data-[variant=dots]:data-[size=medium]:[--texture-pitch:22px] data-[variant=dots]:data-[size=large]:[--texture-cell:4px] ' +
    'data-[variant=dots]:data-[size=large]:[--texture-pitch:32px] data-[variant=grid]:[--texture-pitch:calc(48px*var(--texture-scale))] ' +
    'data-[variant=lines]:data-[size=small]:[--texture-pitch:6px] data-[variant=lines]:data-[size=medium]:[--texture-pitch:8px] ' +
    'data-[variant=lines]:data-[size=large]:[--texture-pitch:14px] data-[variant=pixelate]:[--texture-cell:calc(5px*var(--texture-scale))] ' +
    'data-[variant=pixelate]:[--texture-pitch:calc(15px*var(--texture-scale))] ' +
    'data-[variant=dots]:[background-image:conic-gradient(at_var(--texture-cell)_var(--texture-cell),transparent_0_75%,var(--texture-ink,var(--texture-dot-ink))_75%_100%)] ' +
    'data-[variant=dots]:[background-position:calc(var(--texture-cell)/-2)_calc(var(--texture-cell)/-2)] data-[variant=dots]:[background-size:var(--texture-pitch)_var(--texture-pitch)] ' +
    'data-[variant=grid]:[background-image:linear-gradient(to_right,var(--texture-ink,color-mix(in_srgb,var(--text-default)_22%,transparent))_1px,transparent_1px),linear-gradient(to_bottom,var(--texture-ink,color-mix(in_srgb,var(--text-default)_22%,transparent))_1px,transparent_1px)] ' +
    'data-[variant=grid]:[background-size:var(--texture-pitch)_var(--texture-pitch)] ' +
    'data-[variant=lines]:[background-image:linear-gradient(to_right,var(--texture-ink,color-mix(in_srgb,var(--text-default)_6%,transparent))_1px,transparent_1px)] ' +
    'data-[variant=lines]:[background-size:var(--texture-pitch)_100%]'

  const DITHER_PLANE_CLASS =
    'absolute inset-0 [--texture-span:calc(var(--texture-to,0.92)-var(--texture-from,0.06))] ' +
    '[--texture-at:calc(((var(--texture-rank)+0.5)/16-var(--texture-from,0.06))/var(--texture-span)*100%)] [--texture-soft:calc(100%/32/var(--texture-span))] ' +
    '[background-image:conic-gradient(at_var(--texture-cell)_var(--texture-cell),transparent_0_75%,var(--texture-ink,color-mix(in_srgb,var(--text-default)_85%,transparent))_75%_100%)] ' +
    '[background-position:calc(var(--texture-column)*var(--texture-pitch))_calc(var(--texture-row)*var(--texture-pitch))] ' +
    '[background-size:calc(4*var(--texture-pitch))_calc(4*var(--texture-pitch))] ' +
    '[mask-image:linear-gradient(var(--texture-direction,to_bottom),transparent_calc(var(--texture-at)-var(--texture-soft)),black_calc(var(--texture-at)+var(--texture-soft)))] ' +
    '[mask-mode:alpha]'

  const PIXELATE_CLASS =
    'absolute inset-0 overflow-hidden [background-color:color-mix(in_srgb,var(--primary)_11%,transparent)] ' +
    '[background-image:radial-gradient(circle_at_var(--texture-pool-a,var(--texture-pool-x,86%)_94%),color-mix(in_srgb,var(--primary)_74%,transparent)_0%,color-mix(in_srgb,var(--primary)_44%,transparent)_24%,color-mix(in_srgb,var(--primary)_18%,transparent)_52%,transparent_88%),radial-gradient(circle_at_var(--texture-pool-b,var(--texture-pool-x,98%)_8%),color-mix(in_srgb,var(--primary)_50%,transparent)_0%,color-mix(in_srgb,var(--primary)_20%,transparent)_28%,transparent_62%)] ' +
    '[mask-image:conic-gradient(at_var(--texture-cell)_var(--texture-cell),transparent_0_75%,black_75%_100%)] [mask-mode:alpha] [mask-position:var(--texture-cell)_var(--texture-cell)] ' +
    '[mask-size:var(--texture-pitch)_var(--texture-pitch)]'

  const WAVE_A_CLASS =
    'absolute inset-y-0 start-0 end-[calc(var(--texture-wave-shift)*-1)] animate-texture-wave-a will-change-transform [--texture-band:380px] ' +
    '[--texture-wave-shift:calc(var(--texture-band)/0.98481*var(--texture-wave-pace,1))] ' +
    '[background-image:repeating-linear-gradient(100deg,transparent_0,color-mix(in_srgb,var(--primary)_min(100%,calc(18%*var(--texture-wave-gain,1))),transparent)_calc(var(--texture-band)*0.28),color-mix(in_srgb,var(--primary)_min(100%,calc(50%*var(--texture-wave-gain,1))),transparent)_calc(var(--texture-band)*0.5),color-mix(in_srgb,var(--primary)_min(100%,calc(18%*var(--texture-wave-gain,1))),transparent)_calc(var(--texture-band)*0.72),transparent_var(--texture-band))] ' +
    'motion-reduce:animate-none'

  const WAVE_B_CLASS =
    'absolute inset-y-0 start-[calc(var(--texture-wave-shift)*-1)] end-0 animate-texture-wave-b will-change-transform [--texture-band:260px] ' +
    '[--texture-wave-shift:calc(var(--texture-band)/0.98481*var(--texture-wave-pace,1))] ' +
    '[background-image:repeating-linear-gradient(80deg,transparent_0,color-mix(in_srgb,var(--primary)_min(100%,calc(14%*var(--texture-wave-gain,1))),transparent)_calc(var(--texture-band)*0.3),color-mix(in_srgb,var(--primary)_min(100%,calc(38%*var(--texture-wave-gain,1))),transparent)_calc(var(--texture-band)*0.5),color-mix(in_srgb,var(--primary)_min(100%,calc(14%*var(--texture-wave-gain,1))),transparent)_calc(var(--texture-band)*0.7),transparent_var(--texture-band))] ' +
    'motion-reduce:animate-none'
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    :data-variant="variant"
    :data-size="size"
    :data-fade="fade"
    data-slot="texture"
    aria-hidden="true"
    :class="ROOT_CLASS"
  >
    <span
      v-for="plane in isDither ? ditherPlanes : []"
      :key="plane.rank"
      :style="{
        '--texture-column': plane.x,
        '--texture-row': plane.y,
        '--texture-rank': plane.rank
      }"
      :class="DITHER_PLANE_CLASS"
    />

    <div
      v-if="isPixelate"
      dir="ltr"
      :class="PIXELATE_CLASS"
    >
      <div :class="WAVE_A_CLASS" />
      <div :class="WAVE_B_CLASS" />
    </div>
  </div>
</template>
