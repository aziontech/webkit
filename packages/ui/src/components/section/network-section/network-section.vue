<script setup lang="ts">
  import { computed, defineAsyncComponent, useAttrs } from 'vue'

  import { useDirection } from '../../../composables/use-direction'
  import NetworkMap from '../../content/network-map/network-map.vue'
  import type { ThirdPartyLogoTreatment } from '../../content/third-party-logo/third-party-logo.vue'
  import CardGrid from '../../layout/card-grid/card-grid.vue'
  import CardGridCell from '../../layout/card-grid/card-grid-cell/card-grid-cell.vue'
  import ModuleHeader from '../../layout/module-header/module-header.vue'
  import RegistrationFrame from '../../layout/registration-frame/registration-frame.vue'
  import FeatureItem from '../../marketing/feature-item/feature-item.vue'
  import Stats from '../../marketing/stats/stats.vue'
  import SectionBand from '../parts/section-band.vue'
  import NetworkSectionQuoteGrid from './parts/network-section-quote-grid.vue'

  defineOptions({
    name: 'NetworkSection',
    inheritAttrs: false
  })

  const NetworkSectionGlobeStage = defineAsyncComponent(
    () => import('./parts/network-section-globe-stage.vue')
  )

  export type { ThirdPartyLogoTreatment }

  /** Which layout the band takes. */
  export type NetworkSectionVariant = 'outcomes' | 'benefits' | 'stats' | 'globe'

  /** One client result, rendered as a quote cell on the `outcomes` floor. */
  export type NetworkSectionOutcome = {
    /** URL of the client mark; the cell renders no mark when it is absent. */
    logo?: string
    /** Client name, read as the mark's alt text. */
    logoAlt?: string
    /** Treatment applied to the mark: `color` or `monochrome`; defaults to `color`. */
    logoTreatment?: Exclude<ThirdPartyLogoTreatment, 'knockout'>
    /** The result, quoted. */
    text: string
    /** Phrases of `text` set in the accent. */
    highlights?: string[]
  }

  /** One benefit, rendered as a topic on the `benefits` floor. */
  export type NetworkSectionBenefit = {
    /** The benefit in a few words, the topic's h3. */
    title: string
    /** One or two sentences that explain the benefit. */
    description: string
    /** Icon class of the glyph that leads the topic. */
    icon: string
  }

  /** One claim chip that can sit out the narrow band. */
  export type NetworkSectionClaim = {
    /** The claim, a few words. */
    label: string
    /** Shows the chip below the medium breakpoint; `false` keeps it to wider screens. Defaults to `true`. */
    mobile?: boolean
  }

  /** One headline figure on the `stats` floor. */
  export type NetworkSectionStat = {
    /** The figure itself. */
    value: string
    /** Caption naming what the figure measures. */
    label: string
    /** Qualifier set before the figure. */
    prefix?: string
    /** Unit set after the figure. */
    suffix?: string
  }

  export interface NetworkSectionProps {
    /**
     * Which layout the band takes: `outcomes` closes the map band with the client quotes, `benefits`
     * with the benefit topics on up to three columns, `stats` with the headline figures; `globe` is
     * the reach layout, a centered title over a turning globe with the benefits shown one at a time,
     * closed by the outcomes floor when there are outcomes.
     */
    variant?: NetworkSectionVariant
    /** In-page id set on the band so a `#hash` link can scroll to it. */
    anchor?: string
    /** Eyebrow above the headline. */
    eyebrow?: string
    /** Headline of the band, rendered by the small section title as its `h2` (the large centered one on the `globe` layout); the band renders nothing when empty. */
    title?: string
    /** Supporting sentence under the headline on the `globe` layout. */
    description?: string
    /** Eyebrow-set line above the claims. */
    claimsEyebrow?: string
    /** Short figures rendered as chips under the claims eyebrow, in order; each is a string or `{ label, mobile? }`, where `mobile: false` hides the chip below the medium breakpoint. */
    claims?: (string | NetworkSectionClaim)[]
    /**
     * Client results for the `outcomes` floor, in order, one column each up to four, which also
     * closes the `globe` layout under its stage; each is `{
     * logo?, logoAlt?, logoTreatment?, text, highlights? }` where `logo` is the mark URL (the
     * cell renders no mark without it), `logoAlt` names the client, `logoTreatment` is
     * `'monochrome'` or `'color'`, and `highlights` are the phrases of `text` set in the accent.
     */
    outcomes?: NetworkSectionOutcome[]
    /**
     * Topics for the `benefits` floor, in order, on up to three columns balanced so every row is
     * full, and the cards the `globe` layout shows one at a time; each is `{ title, description,
     * icon }`, rendered as a topic led by its glyph whose title is an `h3`.
     */
    benefits?: NetworkSectionBenefit[]
    /** Figures for the `stats` floor, in order, rendered by `stats`; each is `{ value, label, prefix?, suffix? }`. */
    stats?: NetworkSectionStat[]
    /** Milliseconds each card stays on the `globe` layout before the next one replaces it. */
    autoplayInterval?: number
  }

  const props = withDefaults(defineProps<NetworkSectionProps>(), {
    variant: 'outcomes',
    anchor: '',
    eyebrow: '',
    title: '',
    description: '',
    claimsEyebrow: '',
    claims: () => [],
    outcomes: () => [],
    benefits: () => [],
    stats: () => [],
    autoplayInterval: 4500
  })

  const attrs = useAttrs()

  const isGlobe = computed(() => props.variant === 'globe')

  const chips = computed(() =>
    props.claims.map((claim) =>
      typeof claim === 'string'
        ? { label: claim, mobile: true }
        : { label: claim.label, mobile: claim.mobile ?? true }
    )
  )

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'network-section')

  const direction = useDirection()
  const rtl = computed(() => direction.value === 'rtl')

  const CLAIM_CHIP_CLASS =
    'inline-flex h-6 items-center rounded-(--shape-control) border border-(--primary) bg-[color-mix(in_srgb,var(--primary)_10%,var(--bg-canvas))] px-(--spacing-xs) text-label-sm ' +
    'text-(--text-default) max-md:data-[mobile=hidden]:hidden sm:h-7 sm:px-(--spacing-sm) sm:text-label-md'

  const PANEL_CLASS =
    'relative flex min-h-[38rem] flex-col justify-between gap-(--spacing-xl) p-(--spacing-2xl) max-md:px-(--spacing-xl) ' +
    'md:min-h-[clamp(36rem,60vh,40rem)] lg:min-h-[clamp(340px,52vh,620px)]'
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :anchor="anchor"
    :data-testid="testId"
    data-slot="network-section"
    :data-variant="variant"
    :label="title"
    :filled="title.length > 0"
    :eyebrow="isGlobe ? eyebrow : ''"
    :title="isGlobe ? title : ''"
    :description="isGlobe ? description : ''"
    align="center"
    header-size="large"
    :framed="isGlobe"
  >
    <NetworkSectionGlobeStage
      v-if="isGlobe"
      :benefits="benefits"
      :autoplay-interval="autoplayInterval"
    />

    <NetworkSectionQuoteGrid
      v-if="isGlobe && outcomes.length"
      :items="outcomes"
    />

    <RegistrationFrame
      v-if="!isGlobe"
      flush
      borders="y"
      marks="all"
      class="relative overflow-hidden"
    >
      <NetworkMap
        region="world"
        :position="rtl ? 'top-left' : 'top-right'"
        animated
        :fade="rtl ? 'right' : 'left'"
        :opacity="0.3"
        density="medium"
        :scale="1.3"
        :offset-x="rtl ? -0.5 : 0.5"
        :offset-y="-0.22"
        class="max-md:hidden md:max-lg:[--network-map-fade-start:70%] md:max-lg:[--network-map-fade-end:100%]"
      />

      <div class="relative flex h-full flex-col">
        <div :class="PANEL_CLASS">
          <ModuleHeader
            :framed="false"
            align="start"
            size="small"
            :eyebrow="eyebrow"
            :title="title"
            class="relative [&_h2]:max-w-(--container-lg)"
          />

          <div
            class="relative -mx-(--spacing-2xl) min-h-48 flex-1 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_75%,transparent)] md:hidden"
          >
            <NetworkMap
              region="world"
              position="center"
              animated
              :opacity="0.3"
              density="medium"
              :scale="3.3"
              :offset-x="0.31"
              :offset-y="0.14"
            />
          </div>

          <div class="relative flex flex-col gap-(--spacing-md)">
            <p
              v-if="claimsEyebrow"
              :data-testid="`${testId}__claims-eyebrow`"
              class="m-0 max-w-(--container-sm) text-overline-md text-(--text-muted)"
            >
              {{ claimsEyebrow }}
            </p>

            <ul
              v-if="chips.length"
              class="m-0 flex max-w-(--container-sm) list-none flex-wrap gap-(--spacing-xs) p-0"
            >
              <li
                v-for="claim in chips"
                :key="claim.label"
                :data-mobile="claim.mobile ? null : 'hidden'"
                dir="auto"
                :class="CLAIM_CHIP_CLASS"
              >
                {{ claim.label }}
              </li>
            </ul>
          </div>
        </div>

        <NetworkSectionQuoteGrid
          v-if="variant === 'outcomes' && outcomes.length"
          key="card-grid-1"
          :items="outcomes"
        />

        <CardGrid
          key="card-grid-2"
          v-else-if="variant === 'benefits' && benefits.length"
          flush
          variant="frame"
          :columns="3"
          class="border-t border-(--border-default)"
        >
          <CardGridCell
            v-for="benefit in benefits"
            :key="benefit.title"
            variant="canvas"
          >
            <FeatureItem
              :heading-level="3"
              :icon="benefit.icon"
              :title="benefit.title"
              :description="benefit.description"
            />
          </CardGridCell>
        </CardGrid>

        <Stats
          v-else-if="variant === 'stats' && stats.length"
          key="stats"
          :items="stats"
          class="border-t border-(--border-default)"
        />
      </div>
    </RegistrationFrame>
  </SectionBand>
</template>
