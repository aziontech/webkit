<script setup lang="ts">
  import { computed, onScopeDispose, useAttrs } from 'vue'

  import { labelValue, maxOf, niceTicks } from '../../lib/scale'
  import { useChartContext } from '../composables/use-chart-context'
  import type { ChartAxisType } from '../injection-key'

  defineOptions({ name: 'ChartAxis', inheritAttrs: false })

  export interface ChartAxisProps {
    /** Which axis this is: the category axis or the value axis, by orientation. */
    type: ChartAxisType
    /** The most category labels drawn; the rest are thinned. */
    ticks?: number
  }

  const props = withDefaults(defineProps<ChartAxisProps>(), {
    ticks: 6
  })

  const attrs = useAttrs()
  const ctx = useChartContext()

  onScopeDispose(ctx.registerAxis(() => props.type))

  const LABEL_OFFSET = 8
  const LABEL_DROP = 18
  const LABEL_CHAR_WIDTH = 7
  const LABEL_GUTTER = 12
  const LABEL_SPACING = 16

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'chart-axis')
  const vertical = computed(() => ctx.orientation.value === 'vertical')
  const plot = computed(() => ctx.plot.value)
  const showsCategories = computed(() => (props.type === 'x') === vertical.value)

  const rtl = computed(() => ctx.rtl.value)
  const room = computed(() =>
    rtl.value ? ctx.size.value.width - plot.value.left - plot.value.width : plot.value.left
  )
  const sideX = computed(() =>
    rtl.value ? plot.value.left + plot.value.width + LABEL_OFFSET : plot.value.left - LABEL_OFFSET
  )
  const sideAnchor = computed(() => (rtl.value ? 'start' : 'end'))

  const truncate = (text: string) => {
    if (vertical.value) return text
    const limit = Math.max(4, Math.floor((room.value - LABEL_GUTTER) / LABEL_CHAR_WIDTH))
    return text.length > limit ? `${text.slice(0, limit - 1)}…` : text
  }

  const widest = (texts: string[]) =>
    maxOf(texts.map((text) => text.length)) * LABEL_CHAR_WIDTH + LABEL_SPACING

  const fitEvery = (count: number, span: number, texts: string[]) => {
    if (count <= 1 || span <= 0) return 1
    return Math.max(1, Math.ceil(widest(texts) / (span / (count - 1))))
  }

  type CategoryTick = { key: number; at: number; anchor: 'start' | 'middle' | 'end'; text: string }

  const atEdge = (tick: Omit<CategoryTick, 'anchor'>): CategoryTick => {
    const half = (tick.text.length * LABEL_CHAR_WIDTH) / 2
    if (tick.at - half < 0) return { ...tick, anchor: 'start' }
    return { ...tick, anchor: tick.at + half > ctx.size.value.width ? 'end' : 'middle' }
  }

  const spacedTicks = (texts: string[]) => {
    const layout = ctx.category.value
    const gap = Math.max(widest(texts), plot.value.width / Math.max(1, props.ticks))
    const order = texts
      .map((text, index) => ({ text, index, at: layout.position(index) }))
      .sort((a, b) => a.at - b.at)
    const span = order.length > 1 ? order[order.length - 1]!.at - order[0]!.at : 0
    const stride =
      order.length > 1 ? Math.max(1, Math.ceil(gap / Math.max(1, span / (order.length - 1)))) : 1
    const build = (every: number) =>
      order.flatMap((tick, position) =>
        position % every === 0 ? [atEdge({ key: tick.index, at: tick.at, text: tick.text })] : []
      )
    for (let every = stride; every <= stride * 2; every += 1) {
      const ticks = build(every)
      if (separate(ticks).length === ticks.length) return ticks
    }
    return separate(build(stride))
  }

  const numericTicks = () => {
    const labels = ctx.labels.value
    if (!labels.length || labels.some((label) => typeof label !== 'number')) return null
    const values = labels.map(labelValue)
    const finite = values.filter((value): value is number => value !== null)
    if (finite.length < 2) return null
    const low = Math.min(...finite)
    const high = Math.max(...finite)
    if (high === low) return null
    const layout = ctx.category.value
    const from = layout.position(values.indexOf(low))
    const to = layout.position(values.indexOf(high))
    const at = (value: number) => from + ((value - low) / (high - low)) * (to - from)
    const epsilon = (high - low) * 1e-9
    for (let count = Math.max(1, props.ticks); count >= 1; count -= 1) {
      const inside = niceTicks(low, high, count).ticks.filter(
        (value) => value >= low - epsilon && value <= high + epsilon
      )
      const texts = inside.map((value) => truncate(ctx.formatLabel(value)))
      const spacing = inside.length > 1 ? Math.abs(at(inside[1]!) - at(inside[0]!)) : Infinity
      const ticks = inside.map((value, index) =>
        atEdge({ key: value, at: at(value), text: texts[index]! })
      )
      if (ticks.length && spacing >= widest(texts) && separate(ticks).length === ticks.length)
        return ticks
    }
    return null
  }

  const extent = (tick: CategoryTick): [number, number] => {
    const width = tick.text.length * LABEL_CHAR_WIDTH
    if (tick.anchor === 'middle') return [tick.at - width / 2, tick.at + width / 2]
    const center = plot.value.left + plot.value.width / 2
    return tick.at <= center ? [tick.at, tick.at + width] : [tick.at - width, tick.at]
  }

  const separate = (ticks: CategoryTick[]) => {
    if (ticks.length < 2) return ticks
    const sorted = [...ticks].sort((a, b) => a.at - b.at)
    const first = sorted[0]!
    const last = sorted[sorted.length - 1]!
    const lastStart = extent(last)[0]
    const kept = [first]
    let edge = extent(first)[1]
    for (const tick of sorted.slice(1, -1)) {
      const [start, end] = extent(tick)
      if (start < edge + LABEL_SPACING || end > lastStart - LABEL_SPACING) continue
      kept.push(tick)
      edge = end
    }
    if (lastStart >= extent(first)[1] + LABEL_SPACING) kept.push(last)
    return kept
  }

  const categoryTicks = computed(() => {
    const layout = ctx.category.value
    const total = ctx.labels.value.length
    const texts = ctx.labels.value.map((label) => truncate(ctx.formatLabel(label)))
    if (vertical.value && ctx.labelScale.value === 'linear') {
      return numericTicks() ?? spacedTicks(texts)
    }
    const build = (every: number) => {
      const ticks: CategoryTick[] = []
      for (let index = 0; index < total; index += every) {
        let anchor: CategoryTick['anchor'] = 'middle'
        if (vertical.value && !layout.banded && total > 1) {
          if (index === 0) anchor = rtl.value ? 'end' : 'start'
          else if (index === total - 1) anchor = rtl.value ? 'start' : 'end'
        }
        ticks.push({ key: index, at: layout.position(index), anchor, text: texts[index]! })
      }
      return ticks
    }
    if (!vertical.value) return build(1)
    const first = Math.max(
      Math.ceil(total / Math.max(1, props.ticks)),
      fitEvery(total, plot.value.width, texts)
    )
    for (let every = first; every < total; every += 1) {
      const ticks = build(every)
      const kept = separate(ticks)
      if (kept.length === ticks.length) return kept
    }
    return separate(build(Math.max(1, total)))
  })

  const valueTicks = computed(() => {
    const ticks = ctx.valueTicks.value.map((tick) => ({
      key: tick,
      at: ctx.valueScale.value(tick),
      text: ctx.formatValue(tick)
    }))
    if (vertical.value) return ticks
    const every = fitEvery(
      ticks.length,
      plot.value.width,
      ticks.map((tick) => tick.text)
    )
    return ticks.filter((_, index) => index % every === 0)
  })

  const baseline = computed(() => Math.round(ctx.baseline.value) + 0.5)
</script>

<template>
  <svg
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="chart-axis"
    data-text
    :data-type="type"
    aria-hidden="true"
    direction="ltr"
    :width="ctx.size.value.width"
    :height="ctx.size.value.height"
    class="pointer-events-none col-start-1 row-start-1 overflow-visible"
  >
    <template v-if="showsCategories">
      <line
        v-if="vertical"
        :x1="plot.left"
        :x2="plot.left + plot.width"
        :y1="baseline"
        :y2="baseline"
        stroke="var(--chart-axis)"
        stroke-width="1"
        shape-rendering="crispEdges"
      />
      <line
        v-else
        :x1="baseline"
        :x2="baseline"
        :y1="plot.top"
        :y2="plot.top + plot.height"
        stroke="var(--chart-axis)"
        stroke-width="1"
        shape-rendering="crispEdges"
      />
      <text
        v-for="tick in categoryTicks"
        :key="tick.key"
        :x="vertical ? tick.at : sideX"
        :y="vertical ? plot.top + plot.height + LABEL_DROP : tick.at"
        :dy="vertical ? undefined : '0.32em'"
        :text-anchor="vertical ? tick.anchor : sideAnchor"
        fill="var(--chart-label)"
        class="text-label-sm"
      >
        {{ tick.text }}
      </text>
    </template>
    <template v-else>
      <text
        v-for="tick in valueTicks"
        :key="tick.key"
        :x="vertical ? sideX : tick.at"
        :y="vertical ? tick.at : plot.top + plot.height + LABEL_DROP"
        :dy="vertical ? '0.32em' : undefined"
        :text-anchor="vertical ? sideAnchor : 'middle'"
        fill="var(--chart-label)"
        class="text-label-sm tabular-nums"
      >
        {{ tick.text }}
      </text>
    </template>
  </svg>
</template>
