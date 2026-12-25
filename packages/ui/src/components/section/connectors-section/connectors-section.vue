<script setup lang="ts">
  import { useResizeObserver } from '@vueuse/core'
  import { computed, nextTick, ref, useAttrs, useId, useTemplateRef, watch } from 'vue'

  import { useMediaQuery } from '../../../composables/use-media-query'
  import ThirdPartyLogo from '../../content/third-party-logo/third-party-logo.vue'
  import ModuleHeader, {
    type ModuleHeaderAction
  } from '../../layout/module-header/module-header.vue'
  import RegistrationFrame from '../../layout/registration-frame/registration-frame.vue'
  import { sectionActions } from '../lib/section-actions'
  import SectionActions from '../parts/section-actions.vue'
  import SectionBand from '../parts/section-band.vue'
  import {
    CONNECTORS_ARRIVAL,
    CONNECTORS_CYCLE,
    type ConnectorsSectionGeometry,
    type ConnectorsSectionRect,
    sideConnectors,
    splitHalves,
    stackConnectors,
    tilePlace
  } from './lib/connector-routes'

  defineOptions({
    name: 'ConnectorsSection',
    inheritAttrs: false
  })

  export type { ModuleHeaderAction }

  /** One partner mark set on a tile and routed into the statement. */
  export type ConnectorsSectionMark = {
    /** Company or platform the mark names, used as its alternative text. */
    name: string
    /** URL of the mark on the light and dark themes unless `logoLight` is set. */
    logo: string
    /** URL of the mark shown on the light theme when it needs a different drawing. */
    logoLight?: string
  }

  export interface ConnectorsSectionProps {
    /** The marks set on tiles, in order, the first half at the inline start and the rest at the inline end; each is `{ name, logo, logoLight? }`. The band renders nothing when empty. */
    marks?: ConnectorsSectionMark[]
    /** In-page id set on the band so a `#hash` link can scroll to it. */
    anchor?: string
    /** Eyebrow above the statement. */
    eyebrow?: string
    /** The statement the connectors dock into, rendered as the band's `h2` and naming its region. */
    title?: string
    /** Supporting sentence under the statement. */
    description?: string
    /** Large button under the statement; `{ label, href, trailing?, target? }`. Shown only with a label and a link. */
    primaryAction?: ModuleHeaderAction
  }

  const props = withDefaults(defineProps<ConnectorsSectionProps>(), {
    marks: () => [],
    anchor: '',
    eyebrow: '',
    title: '',
    description: '',
    primaryAction: undefined
  })

  const attrs = useAttrs()
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const wide = useMediaQuery('(min-width: 48rem)')
  const still = useMediaQuery('(prefers-reduced-motion: reduce)')

  const regionEl = useTemplateRef<HTMLDivElement>('regionEl')
  const hubEl = useTemplateRef<HTMLDivElement>('hubEl')
  const tileEls = useTemplateRef<HTMLElement[]>('tileEls')

  const geometry = ref<ConnectorsSectionGeometry>({
    width: 0,
    height: 0,
    hub: { left: 0, right: 0, top: 0, bottom: 0 },
    tiles: []
  })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'connectors-section'
  })

  const hasMarks = computed(() => props.marks.length > 0)

  const actions = computed(() => sectionActions(props.primaryAction, undefined))

  const tiles = computed(() =>
    splitHalves(props.marks).flatMap((half, side) =>
      half.map((mark, index) => {
        const place = tilePlace(half.length, index, side === 1)
        return {
          ...mark,
          style: { insetInlineStart: `${place.inset}%`, top: `${place.top}%` }
        }
      })
    )
  )

  const hubY = computed(() => (geometry.value.hub.top + geometry.value.hub.bottom) / 2)

  const connectors = computed(() => {
    if (!geometry.value.width) return []
    const keys = props.marks.map((mark) => mark.name)
    return wide.value
      ? sideConnectors(geometry.value, keys, uid)
      : stackConnectors(geometry.value, keys, uid)
  })

  const cycle = `${CONNECTORS_CYCLE}s`
  const travelTimes = `0;${CONNECTORS_ARRIVAL};1`
  const arrivalTimes = `0;${CONNECTORS_ARRIVAL - 0.04};${CONNECTORS_ARRIVAL + 0.06};${CONNECTORS_ARRIVAL + 0.3};1`

  const within = (outer: DOMRect, element: Element): ConnectorsSectionRect => {
    const rect = element.getBoundingClientRect()
    return {
      left: rect.left - outer.left,
      right: rect.right - outer.left,
      top: rect.top - outer.top,
      bottom: rect.bottom - outer.top
    }
  }

  const measure = () => {
    if (!regionEl.value || !hubEl.value) return
    const outer = regionEl.value.getBoundingClientRect()
    geometry.value = {
      width: outer.width,
      height: outer.height,
      hub: within(outer, hubEl.value),
      tiles: (tileEls.value ?? []).map((tile) => within(outer, tile))
    }
  }

  useResizeObserver([regionEl, hubEl], () => measure())

  watch([wide, () => props.marks], () => nextTick(measure))

  const TILE_CLASS =
    'relative z-1 flex size-14 items-center justify-center rounded-(--shape-card) border ' +
    'border-(--illustration-line-muted) bg-(--illustration-surface-raised) md:absolute md:size-16 ' +
    'md:-translate-x-1/2 md:-translate-y-1/2 rtl:md:translate-x-1/2'

  const GLOW_CLASS =
    'pointer-events-none absolute inset-x-0 mx-auto hidden aspect-square w-[52%] -translate-y-1/2 rounded-full ' +
    'opacity-50 blur-3xl ' +
    '[background:radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_24%,transparent),transparent)] ' +
    'md:block'
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :anchor="anchor"
    :data-testid="testId"
    data-slot="connectors-section"
    :filled="hasMarks"
    :label="title"
  >
    <div
      ref="regionEl"
      :data-testid="`${testId}__region`"
      :data-layout="wide ? 'side' : 'stack'"
      data-slot="connectors-section-region"
      class="relative flex flex-col items-center gap-(--spacing-2xl) pb-(--spacing-2xl) md:p-0"
    >
      <div
        aria-hidden="true"
        :class="GLOW_CLASS"
        :style="{ top: `${hubY}px` }"
      />

      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-0 start-0 hidden w-[20%] md:block"
      >
        <RegistrationFrame
          borders="none"
          marks="end"
          class="h-full"
        />
      </div>
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-0 end-0 hidden w-[20%] md:block"
      >
        <RegistrationFrame
          borders="none"
          marks="start"
          class="h-full"
        />
      </div>

      <div
        ref="hubEl"
        data-slot="connectors-section-hub"
        class="relative w-full bg-(--bg-canvas) md:w-[60%]"
      >
        <RegistrationFrame
          :borders="wide ? 'x' : 'bottom'"
          :marks="wide ? 'all' : 'bottom'"
        >
          <div
            class="flex flex-col items-center justify-center px-(--spacing-lg) py-(--spacing-2xl) md:min-h-136 md:px-(--spacing-2xl)"
          >
            <ModuleHeader
              align="center"
              size="medium"
              :framed="false"
              :eyebrow="eyebrow"
              :title="title"
              :description="description"
            >
              <template
                v-if="actions.length"
                #actions
              >
                <SectionActions :actions="actions" />
              </template>
            </ModuleHeader>
          </div>
        </RegistrationFrame>
      </div>

      <div
        class="flex flex-wrap justify-center gap-(--spacing-md) px-(--spacing-lg) pt-(--spacing-2xl) md:contents"
      >
        <span
          v-for="tile in tiles"
          ref="tileEls"
          :key="tile.name"
          :data-testid="`${testId}__tile`"
          data-slot="connectors-section-tile"
          :class="TILE_CLASS"
          :style="wide ? tile.style : undefined"
        >
          <ThirdPartyLogo
            :name="tile.name"
            :src="tile.logo"
            :src-light="tile.logoLight ?? ''"
            size="medium"
            class="max-w-[70%]"
          />
        </span>
      </div>

      <svg
        aria-hidden="true"
        :data-testid="`${testId}__connectors`"
        :viewBox="`0 0 ${geometry.width || 1} ${geometry.height || 1}`"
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
          data-slot="connectors-section-connector"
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
              data-slot="connectors-section-packet"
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
              class="stroke-(--primary) dark:stroke-(--illustration-ink)"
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
  </SectionBand>
</template>
