<script setup lang="ts">
  import { useMediaQuery, usePreferredReducedMotion, useResizeObserver } from '@vueuse/core'
  import { computed, nextTick, ref, useAttrs, useId, useTemplateRef, watch } from 'vue'

  import Button from '../../actions/button/button.vue'
  import FrameBox from '../../layout/frame-box/frame-box.vue'
  import SectionModule from '../../marketing/section-module/section-module.vue'
  import SectionTitle from '../../marketing/section-title/section-title.vue'

  defineOptions({
    name: 'ConnectorsBand',
    inheritAttrs: false
  })

  /** One partner mark set on a tile and routed into the statement. */
  export type ConnectorsBandMark = {
    /** Stable key of the mark. */
    key: string
    /** URL of the mark drawn on the light theme. */
    src: string
    /** Company the mark names, read as the image's alternative text. */
    alt: string
    /** URL of the mark drawn on the dark theme; the light mark is kept when absent. */
    darkSrc?: string
    /** Width of the mark inside its tile; any CSS length. */
    width?: string
  }

  /** The button under the statement. */
  export type ConnectorsBandAction = {
    /** Visible label of the action. */
    label: string
    /** Destination the action links to. */
    href: string
    /** Closes the label on a trailing chevron that reads as "go". */
    trailing?: boolean
    /** Link target of the action. */
    target?: '_blank' | '_self'
  }

  interface Props {
    /** The marks set on tiles, in order, the first half on the left and the rest on the right; each item is `{ key, src, alt, darkSrc?, width? }`. */
    marks?: ConnectorsBandMark[]
    /** In-page id set on the band's root, so a hash link can target it. */
    anchor?: string
    /** Overline above the statement. */
    eyebrow?: string
    /** The statement the connectors dock into, rendered by the section title as its `h2`. */
    title?: string
    /** Supporting sentence under the statement. */
    description?: string
    /** Button under the statement; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent. */
    primaryAction?: ConnectorsBandAction
  }

  const props = withDefaults(defineProps<Props>(), {
    marks: () => [],
    anchor: '',
    eyebrow: '',
    title: '',
    description: '',
    primaryAction: undefined
  })

  interface ConnectorsBandBox {
    width: number
    height: number
    left: number
    right: number
    bottom: number
    hubY: number
    stack: { x: number; top: number }[]
  }

  interface ConnectorsBandConnector {
    key: string
    gradientId: string
    line: string
    gradient: { x1: number; y1: number; x2: number; y2: number }
    begin: string
  }

  const TOP = 20
  const BOTTOM = 80
  const TILE = 64
  const LANE = 40
  const RADIUS = 20
  const CYCLE = 3.6
  const ARRIVAL = 0.4

  const attrs = useAttrs()
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const motion = usePreferredReducedMotion()
  const wide = useMediaQuery('(min-width: 768px)')

  const region = useTemplateRef<HTMLDivElement>('region')
  const hub = useTemplateRef<HTMLDivElement>('hub')
  const tileEls = useTemplateRef<HTMLElement[]>('tileEls')

  const box = ref<ConnectorsBandBox>({
    width: 0,
    height: 0,
    left: 0,
    right: 0,
    bottom: 0,
    hubY: 0,
    stack: []
  })

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'sections-connectors-band'
  )

  const hasMarks = computed(() => props.marks.length > 0)

  const still = computed(() => motion.value === 'reduce')

  const primary = computed(() =>
    props.primaryAction?.label && props.primaryAction.href ? props.primaryAction : null
  )

  const halves = computed(() => {
    const half = Math.ceil(props.marks.length / 2)
    return [props.marks.slice(0, half), props.marks.slice(half)]
  })

  const placeOf = (count: number, index: number, mirrored: boolean) => {
    const y = count === 1 ? 50 : TOP + ((BOTTOM - TOP) * index) / (count - 1)
    const offset = count > 2 && index === Math.floor(count / 2) ? 5 : 10
    return { x: mirrored ? 100 - offset : offset, y }
  }

  const tiles = computed(() =>
    halves.value.flatMap((marks, sideIndex) =>
      marks.map((mark, index) => {
        const { x, y } = placeOf(marks.length, index, sideIndex === 1)
        return { ...mark, style: { left: `${x}%`, top: `${y}%` } }
      })
    )
  )

  const measure = () => {
    if (!region.value || !hub.value) return
    const outer = region.value.getBoundingClientRect()
    const inner = hub.value.getBoundingClientRect()
    box.value = {
      width: outer.width,
      height: outer.height,
      left: inner.left - outer.left,
      right: inner.right - outer.left,
      bottom: inner.bottom - outer.top,
      hubY: inner.top - outer.top + inner.height / 2,
      stack: (tileEls.value ?? []).map((tile) => {
        const rect = tile.getBoundingClientRect()
        return { x: rect.left - outer.left + rect.width / 2, top: rect.top - outer.top }
      })
    }
  }

  const route = (startX: number, startY: number, endX: number, endY: number) => {
    const dir = Math.sign(endX - startX)
    const turnX = startX + (endX - startX) * 0.4
    const drop = endY - startY
    if (Math.abs(drop) < 1) return `M ${startX} ${startY} H ${endX}`
    const v = Math.sign(drop)
    const r = Math.min(RADIUS, Math.abs(drop) / 2, Math.abs(turnX - startX))
    return [
      `M ${startX} ${startY}`,
      `H ${turnX - dir * r}`,
      `Q ${turnX} ${startY} ${turnX} ${startY + v * r}`,
      `V ${endY - v * r}`,
      `Q ${turnX} ${endY} ${turnX + dir * r} ${endY}`,
      `H ${endX}`
    ].join(' ')
  }

  const rise = (startX: number, startY: number, turnY: number, endX: number, endY: number) => {
    const run = endX - startX
    if (Math.abs(run) < 1) return `M ${startX} ${startY} V ${endY}`
    const dir = Math.sign(run)
    const r = Math.min(RADIUS, Math.abs(run) / 2, startY - turnY, turnY - endY)
    return [
      `M ${startX} ${startY}`,
      `V ${turnY + r}`,
      `Q ${startX} ${turnY} ${startX + dir * r} ${turnY}`,
      `H ${endX - dir * r}`,
      `Q ${endX} ${turnY} ${endX} ${turnY - r}`,
      `V ${endY}`
    ].join(' ')
  }

  const sideConnectors = (): ConnectorsBandConnector[] => {
    const { width, height, left, right, hubY } = box.value
    return halves.value.flatMap((marks, sideIndex) => {
      const mirrored = sideIndex === 1
      return marks.map((mark, index) => {
        const { x, y } = placeOf(marks.length, index, mirrored)
        const tileX = (x / 100) * width + (mirrored ? -TILE / 2 : TILE / 2)
        const tileY = (y / 100) * height
        const portY = hubY + (index - (marks.length - 1) / 2) * LANE
        const portX = mirrored ? right : left
        return {
          key: mark.key,
          gradientId: `${uid}c${sideIndex}n${index}`,
          line: route(tileX, tileY, portX, portY),
          gradient: { x1: tileX, y1: 0, x2: portX, y2: 0 },
          begin: `${((CYCLE / marks.length) * index).toFixed(2)}s`
        }
      })
    })
  }

  const stackConnectors = (): ConnectorsBandConnector[] => {
    const { width, bottom, stack } = box.value
    const count = props.marks.length
    if (stack.length !== count) return []
    const centerX = width / 2
    const rowTop = Math.min(...stack.map((tile) => tile.top))
    const span = rowTop - bottom
    const outermost = Math.max((count - 1) / 2, 1)
    return props.marks.map((mark, index) => {
      const { x, top } = stack[index]
      const offset = index - (count - 1) / 2
      const portX = centerX + offset * LANE
      const turnY = rowTop - span * (0.3 + (0.4 * Math.abs(offset)) / outermost)
      return {
        key: mark.key,
        gradientId: `${uid}s${index}`,
        line: rise(x, top, turnY, portX, bottom),
        gradient: { x1: 0, y1: top, x2: 0, y2: bottom },
        begin: `${((CYCLE / count) * index).toFixed(2)}s`
      }
    })
  }

  const connectors = computed(() => {
    if (!box.value.width) return []
    return wide.value ? sideConnectors() : stackConnectors()
  })

  const cycle = `${CYCLE}s`
  const travelTimes = `0;${ARRIVAL};1`
  const arrivalTimes = `0;${ARRIVAL - 0.04};${ARRIVAL + 0.06};${ARRIVAL + 0.3};1`

  useResizeObserver([region, hub], () => measure())

  watch([wide, () => props.marks], () => nextTick(measure))
</script>

<template>
  <section
    v-bind="$attrs"
    :id="anchor || undefined"
    :data-testid="testId"
    :aria-label="title || undefined"
    class="scroll-mt-(--spacing-xxl)"
  >
    <SectionModule
      v-if="hasMarks"
      :divided="false"
      :padded="false"
    >
      <FrameBox
        flush
        borders="y"
        marks="all"
      >
        <div
          ref="region"
          class="relative flex flex-col items-center gap-(--spacing-xxl) pb-(--spacing-xxl) md:p-0"
        >
          <div
            aria-hidden="true"
            class="pointer-events-none absolute left-1/2 hidden aspect-square w-[52%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-3xl [background:radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_24%,transparent),transparent)] md:block"
            :style="{ top: `${box.hubY}px` }"
          />

          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 left-0 hidden w-[20%] md:block"
          >
            <FrameBox
              borders="none"
              marks="right"
              class="h-full"
            />
          </div>
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 right-0 hidden w-[20%] md:block"
          >
            <FrameBox
              borders="none"
              marks="left"
              class="h-full"
            />
          </div>

          <div
            ref="hub"
            class="relative w-full bg-(--bg-canvas) md:w-[60%]"
          >
            <FrameBox
              :borders="wide ? 'x' : 'bottom'"
              :marks="wide ? 'all' : 'bottom'"
            >
              <div
                class="flex flex-col items-center justify-center px-(--spacing-lg) py-(--spacing-xxl) md:min-h-136 md:px-(--spacing-xxl)"
              >
                <SectionTitle
                  kind="centered"
                  size="medium"
                  :framed="false"
                  :eyebrow="eyebrow"
                  :title="title"
                  :description="description"
                >
                  <template
                    v-if="primary"
                    #actions
                  >
                    <Button
                      :label="primary.label"
                      :href="primary.href"
                      :target="primary.target"
                      kind="secondary"
                      size="large"
                      :icon="primary.trailing ? 'pi pi-chevron-right' : ''"
                      icon-position="trailing"
                      :animated="Boolean(primary.trailing)"
                      data-testid="sections-connectors-band-primary-action"
                    />
                  </template>
                </SectionTitle>
              </div>
            </FrameBox>
          </div>

          <div
            class="flex flex-wrap justify-center gap-(--spacing-md) px-(--spacing-lg) pt-(--spacing-xxl) md:contents"
          >
            <span
              v-for="tile in tiles"
              ref="tileEls"
              :key="tile.key"
              class="relative z-1 flex size-14 items-center justify-center rounded-(--shape-card) border border-(--illustration-line-muted) bg-(--illustration-surface-raised) md:absolute md:size-16 md:-translate-x-1/2 md:-translate-y-1/2"
              :style="wide ? tile.style : undefined"
            >
              <img
                :src="tile.src"
                :alt="tile.alt"
                :data-themed="tile.darkSrc ? 'light' : null"
                class="h-auto data-[themed=light]:[[data-theme=dark]_&]:hidden"
                :style="{ width: tile.width ?? '60%' }"
              />
              <img
                v-if="tile.darkSrc"
                :src="tile.darkSrc"
                alt=""
                aria-hidden="true"
                class="hidden h-auto [[data-theme=dark]_&]:block"
                :style="{ width: tile.width ?? '60%' }"
              />
            </span>
          </div>

          <svg
            aria-hidden="true"
            :viewBox="`0 0 ${box.width || 1} ${box.height || 1}`"
            class="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient
                v-for="connector in connectors"
                :id="connector.gradientId"
                :key="connector.key"
                gradientUnits="userSpaceOnUse"
                :x1="connector.gradient.x1"
                :y1="connector.gradient.y1"
                :x2="connector.gradient.x2"
                :y2="connector.gradient.y2"
              >
                <stop
                  offset="0"
                  stop-color="var(--primary)"
                  stop-opacity="0"
                />
                <stop
                  offset="0.6"
                  stop-color="var(--primary)"
                  stop-opacity="0.55"
                />
                <stop
                  offset="1"
                  stop-color="var(--primary)"
                />
              </linearGradient>
            </defs>
            <g
              v-for="connector in connectors"
              :key="connector.key"
            >
              <path
                :d="connector.line"
                fill="none"
                stroke="var(--illustration-line)"
                stroke-width="1"
              />
              <path
                :d="connector.line"
                fill="none"
                :stroke="`url(#${connector.gradientId})`"
                stroke-width="6"
                stroke-linecap="round"
                opacity="0.25"
                class="blur-xs"
              >
                <animate
                  v-if="!still"
                  attributeName="opacity"
                  values="0.25;0.25;1;0.25;0.25"
                  :keyTimes="arrivalTimes"
                  :dur="cycle"
                  :begin="connector.begin"
                  repeatCount="indefinite"
                />
              </path>
              <path
                :d="connector.line"
                fill="none"
                :stroke="`url(#${connector.gradientId})`"
                stroke-width="1.5"
              />
              <template v-if="!still">
                <path
                  :d="connector.line"
                  pathLength="100"
                  fill="none"
                  stroke="var(--primary)"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-dasharray="14 200"
                  stroke-dashoffset="20"
                  class="opacity-70 blur-xs"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    values="20;-104;-104"
                    :keyTimes="travelTimes"
                    calcMode="spline"
                    keySplines="0.4 0 0.2 1;0 0 1 1"
                    :dur="cycle"
                    :begin="connector.begin"
                    repeatCount="indefinite"
                  />
                </path>
                <path
                  :d="connector.line"
                  pathLength="100"
                  fill="none"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-dasharray="14 200"
                  stroke-dashoffset="20"
                  class="stroke-(--primary) [[data-theme=dark]_&]:stroke-(--illustration-ink)"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    values="20;-104;-104"
                    :keyTimes="travelTimes"
                    calcMode="spline"
                    keySplines="0.4 0 0.2 1;0 0 1 1"
                    :dur="cycle"
                    :begin="connector.begin"
                    repeatCount="indefinite"
                  />
                </path>
              </template>
            </g>
          </svg>
        </div>
      </FrameBox>
    </SectionModule>
  </section>
</template>
