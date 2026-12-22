<script setup lang="ts">
  import { computed, defineAsyncComponent, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import Illustration from '../../content/illustration/illustration.vue'
  import type { TagSeverity } from '../../content/tag/tag.vue'
  import type { ModuleHeaderAction } from '../../layout/module-header/module-header.vue'
  import Hero from '../../marketing/hero/hero.vue'
  import HeroTitle, {
    type HeroTitleEyebrowPrefix
  } from '../../marketing/hero/hero-title/hero-title.vue'
  import { useNewTabName } from '../lib/use-new-tab-name'
  import { ART_BOUNDS, DEFAULT_BOUNDS } from './lib/art-bounds'

  defineOptions({
    name: 'HeroSection',
    inheritAttrs: false
  })

  export type { ModuleHeaderAction }

  /** Layout of the opening band. */
  export type HeroSectionVariant =
    | 'center'
    | 'title-band'
    | 'center-band'
    | 'compact-band'
    | 'copy-beside-art'
    | 'copy-on-top-art'

  /** Length of the headline: `short` sets it on a measure derived from its length, in two balanced lines; `long` lets it take the whole column. */
  export type HeroSectionTitleLength = 'short' | 'long'

  /** Vertical rhythm of the band. */
  export type HeroSectionSize = 'medium' | 'large'

  /** An image set beside the copy instead of an illustration. */
  export type HeroSectionImage = {
    /** Address of the image. */
    src: string
    /** Text alternative of the image. */
    alt: string
    /** Intrinsic width of the image, in pixels. */
    width: number
    /** Intrinsic height of the image, in pixels. */
    height: number
  }

  /** One card of the topology drawn under the copy. */
  export type HeroSectionNode = {
    /** Kind of resource the card stands for, set above its title. */
    eyebrow: string
    /** Icon class drawn before the eyebrow. */
    icon: string
    /** Name of the resource; a card without it is skipped. */
    title: string
    /** Status shown in the card's tag. */
    label: string
    /** Severity of the status tag. */
    severity: TagSeverity
    /** Marks the card as the focus of the scene. */
    lit?: boolean
  }

  /** One column of the topology drawn under the copy. */
  export type HeroSectionLevel = {
    /** The cards of the column, top to bottom. */
    nodes: HeroSectionNode[]
  }

  /** One argument of the grid under the band. */
  export type HeroSectionItem = {
    /** Icon class drawn above the heading. */
    icon: string
    /** Short heading of the argument. */
    title: string
    /** One sentence supporting the heading. */
    description: string
  }

  export interface HeroSectionProps {
    /**
     * Layout of the band: `center` fills a screen over a dot field, `title-band` is a padded
     * band, `center-band` is a large site-wide band with the copy centered, `compact-band` is a
     * short site-wide band with the copy at the start, `copy-beside-art` sets an illustration or
     * an image beside the copy, `copy-on-top-art` fills a screen with the copy centered over a
     * scene in the `top` or `bottom` slot.
     */
    variant?: HeroSectionVariant
    /** Vertical rhythm of the band; `large` is the opening a product page leads with. */
    size?: HeroSectionSize
    /** Short overline above the headline. */
    eyebrow?: string
    /** Opening words of the headline, painted in the brand accent; reads as one sentence with `title`. */
    titleHighlight?: string
    /** Page headline, rendered as the page `h1`; the band renders nothing when empty. */
    title?: string
    /** Sentence under the headline. */
    description?: string
    /** First button under the headline; `{ label, href, trailing?, target? }`. Shown only with a label and a link. */
    primaryAction?: ModuleHeaderAction
    /** Second, outlined button beside the first; `{ label, href, trailing?, target? }`. Shown only with a label and a link. */
    secondaryAction?: ModuleHeaderAction
    /** Eyebrow above the client marquee; empty uses the locale catalog (`Proven on mission-critical workloads`). */
    marqueeLabel?: string
    /** Registry names of the client marks on the band floor, in order; the marquee renders only when it has marks. */
    marqueeMarks?: string[]
    /** Registry name of the illustration set beside the copy in the `copy-beside-art` layout. */
    illustration?: string
    /** Accessible description of the illustration. */
    illustrationAriaLabel?: string
    /**
     * Image set beside the copy in the `copy-beside-art` layout when no `illustration` is given;
     * `{ src, alt, width, height }`. A portrait image (taller than wide) is drawn at half width,
     * centered, below `md`.
     */
    image?: HeroSectionImage
    /** Mark set before the eyebrow (`//`, `<>`, `</>`, or empty for none); drawn only with an eyebrow. */
    eyebrowPrefix?: HeroTitleEyebrowPrefix
    /** In-page id set on the band so a `#hash` link can scroll to it. */
    anchor?: string
    /** Height of the site header above the band, taken out of a band that fills a screen; defaults to the SiteHeaderSection bar's token, any CSS length, empty for a page with no header above it. */
    headerOffset?: string
    /**
     * Length of the headline: `short` (up to 45 characters) sets it on a measure derived from its
     * length in the centered layouts, so it breaks over two balanced lines while the sentence under
     * it keeps the full column; `long` (46 to 55 characters) lets the headline take the whole
     * column, still in two lines.
     */
    titleLength?: HeroSectionTitleLength
    /** Drops the dot texture of the `center` layout. */
    plain?: boolean
    /**
     * Columns of the topology the `copy-on-top-art` layout draws under the copy when neither
     * scene slot is given, left to right; each is `{ nodes }`, the cards top to bottom, each `{
     * eyebrow, icon, title, label, severity, lit? }`. A card without `title` is skipped.
     */
    levels?: HeroSectionLevel[]
    /** Arguments in a framed grid under the band, three to a row; each is `{ icon, title, description }`. The grid renders only when there are items. */
    items?: HeroSectionItem[]
  }

  const props = withDefaults(defineProps<HeroSectionProps>(), {
    variant: 'title-band',
    size: 'medium',
    eyebrow: '',
    titleHighlight: '',
    title: '',
    description: '',
    primaryAction: undefined,
    secondaryAction: undefined,
    marqueeLabel: '',
    marqueeMarks: () => [],
    illustration: '',
    illustrationAriaLabel: '',
    image: undefined,
    eyebrowPrefix: '//',
    anchor: '',
    headerOffset: 'var(--layout-header-height)',
    titleLength: 'short',
    plain: false,
    levels: () => [],
    items: () => []
  })

  const slots = defineSlots<{
    /** A scene in the window above the copy (a `ConsoleMockup`, a diagram). */
    top?(): unknown
    /** A scene in the window under the copy, entering after it. */
    bottom?(): unknown
  }>()

  const attrs = useAttrs()
  const newTabName = useNewTabName()

  const HeroSectionTopology = defineAsyncComponent(
    () => import('./parts/hero-section-topology.vue')
  )

  const HeroSectionArguments = defineAsyncComponent(
    () => import('./parts/hero-section-arguments.vue')
  )
  const { t } = useTranslate({ heroSection: en.heroSection })

  const percent = (value: number) => `${(value * 100).toFixed(2)}%`

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'hero-section')

  const BANDS: HeroSectionVariant[] = ['title-band', 'center-band', 'compact-band']

  const isScreen = () =>
    !BANDS.includes(props.variant) && !(props.variant === 'center' && slots.bottom)

  const isCentered = computed(
    () => props.variant !== 'copy-beside-art' && props.variant !== 'compact-band'
  )

  const heroWidth = computed(() => {
    if (
      props.variant === 'center' ||
      props.variant === 'copy-on-top-art' ||
      props.variant === 'center-band' ||
      props.variant === 'compact-band'
    )
      return 'site'
    return '5xl'
  })

  const heroSize = computed(() => {
    if (props.variant === 'center-band') return 'large'
    if (props.variant === 'compact-band') return 'medium'
    return props.size
  })

  const titleWidth = computed(() => {
    if (props.variant === 'title-band') return '4xl'
    if (props.variant === 'copy-beside-art') return 'xl'
    return props.variant === 'copy-on-top-art' || props.titleLength === 'short' ? '2xl' : '3xl'
  })

  const narrowTitle = computed(
    () => isCentered.value && props.variant !== 'copy-on-top-art' && props.titleLength === 'short'
  )

  const dots = computed(() => props.variant === 'center' && !props.plain)

  const hasArt = computed(
    () => props.variant === 'copy-beside-art' && Boolean(props.illustration || props.image?.src)
  )

  const artStyle = computed(() => {
    if (!props.illustration) {
      return {
        '--hero-section-art-width': '100%',
        '--hero-section-art-bleed': '0%',
        '--hero-section-art-bleed-rtl': '0%',
        '--hero-section-art-trim-top': '0%',
        '--hero-section-art-trim-bottom': '0%'
      }
    }
    const {
      canvas,
      start,
      end,
      share = 0.9,
      top = 0,
      bottom = 0,
      rows = 0,
      centered = false
    } = ART_BOUNDS[props.illustration] ?? DEFAULT_BOUNDS
    const width = (share * canvas) / (end - start)
    const middle = (start + end) / 2 / canvas
    const bleed = centered ? width * (1 - middle) - 0.5 : (width * (canvas - end)) / canvas
    const bleedRtl = centered ? width * middle - 0.5 : (width * start) / canvas
    return {
      '--hero-section-art-width': percent(width),
      '--hero-section-art-bleed': percent(bleed),
      '--hero-section-art-bleed-rtl': percent(bleedRtl),
      '--hero-section-art-trim-top': percent((width * top) / canvas),
      '--hero-section-art-trim-bottom': percent(rows ? (width * (rows - bottom)) / canvas : 0)
    }
  })

  const ART_CLASS =
    'w-full [--hero-section-art-edge:var(--hero-section-art-bleed)] rtl:[--hero-section-art-edge:var(--hero-section-art-bleed-rtl)] ' +
    'md:-mt-(--hero-section-art-trim-top) md:-mb-(--hero-section-art-trim-bottom) md:w-(--hero-section-art-width) md:max-w-none md:shrink-0 md:-me-(--hero-section-art-edge)'

  const portrait = computed(() => Boolean(props.image && props.image.height > props.image.width))

  const headline = computed(() => [props.titleHighlight, props.title].filter(Boolean).join(' '))

  const primary = computed(() =>
    props.primaryAction?.label && props.primaryAction.href ? props.primaryAction : null
  )

  const secondary = computed(() =>
    props.secondaryAction?.label && props.secondaryAction.href ? props.secondaryAction : null
  )

  const levelColumns = computed(() =>
    props.levels
      .map((level) => level.nodes.filter((node) => node.title))
      .filter((nodes) => nodes.length > 0)
  )

  const scene = () =>
    props.variant === 'copy-on-top-art' && !slots.top && !slots.bottom ? levelColumns.value : []

  const SCENE_CLASS =
    'flex animate-content-enter justify-center pb-(--spacing-2xl) [--content-enter-delay:var(--transition-duration-fast-02)] ' +
    'motion-reduce:animate-none has-[>[data-slot^=console-mockup]]:mx-auto has-[>[data-slot^=console-mockup]]:box-content has-[>[data-slot^=console-mockup]]:h-80 ' +
    'has-[>[data-slot^=console-mockup]]:max-w-(--container-3xl) has-[>[data-slot^=console-mockup]]:px-(--spacing-md) md:has-[>[data-slot^=console-mockup]]:h-[30rem]'
</script>

<template>
  <div
    v-bind="$attrs"
    :id="anchor || undefined"
    :data-testid="testId"
    data-slot="hero-section"
    :data-variant="variant"
    :data-title-measure="narrowTitle ? 'narrow' : null"
    :style="narrowTitle ? { '--hero-section-title-chars': headline.length } : undefined"
    class="scroll-mt-(--spacing-2xl) data-[title-measure=narrow]:[&_h1]:max-w-[min(100%,max(var(--container-lg),calc(var(--hero-section-title-chars)*0.4ch+3ch)))]"
  >
    <Hero
      v-if="title"
      :variant="isScreen() ? 'screen' : 'band'"
      :size="heroSize"
      :max-width="heroWidth"
      :texture="dots ? 'dots' : 'none'"
      :texture-fade="dots ? 'top' : 'none'"
      :padded="variant !== 'copy-on-top-art'"
      :media-align="variant === 'copy-beside-art' ? 'end' : 'center'"
      :offset="isScreen() ? headerOffset : ''"
      :marquee="marqueeMarks.length > 0"
      :marquee-marks="marqueeMarks"
      :marquee-label="marqueeLabel || t('heroSection.carouselLabel')"
      :aria-label="headline"
    >
      <div
        :data-spaced="variant === 'copy-on-top-art' || null"
        class="data-[spaced]:py-(--spacing-2xl)"
      >
        <HeroTitle
          :align="isCentered ? 'center' : 'start'"
          :mobile-align="variant === 'copy-beside-art' ? 'center' : undefined"
          :max-width="titleWidth"
          :eyebrow="eyebrow"
          :eyebrow-prefix="eyebrow ? eyebrowPrefix : ''"
          :title-highlight="titleHighlight"
          :title="title"
          :description="description"
          size="large"
        >
          <template
            v-if="primary || secondary"
            #actions
          >
            <Button
              v-if="primary"
              :label="primary.label"
              :href="primary.href"
              :target="primary.target"
              :aria-label="newTabName(primary)"
              variant="secondary"
              size="large"
              :icon="primary.trailing ? 'az az-chevron-right' : ''"
              :icon-position="primary.trailing ? 'trailing' : 'leading'"
              :animated="Boolean(primary.trailing)"
            />
            <Button
              key="button-2"
              v-if="secondary"
              :label="secondary.label"
              :href="secondary.href"
              :target="secondary.target"
              :aria-label="newTabName(secondary)"
              variant="outline"
              size="large"
              :icon="secondary.trailing ? 'az az-chevron-right' : ''"
              :icon-position="secondary.trailing ? 'trailing' : 'leading'"
              :animated="Boolean(secondary.trailing)"
            />
          </template>
        </HeroTitle>
      </div>

      <template
        v-if="slots.top"
        #top
      >
        <slot name="top" />
      </template>

      <template
        v-if="slots.bottom || scene().length > 0"
        #bottom
      >
        <div class="@container">
          <div :class="SCENE_CLASS">
            <slot name="bottom">
              <HeroSectionTopology :nodes="scene()" />
            </slot>
          </div>
        </div>
      </template>

      <template
        v-if="hasArt"
        #media
      >
        <div
          :style="artStyle"
          :class="ART_CLASS"
        >
          <Illustration
            v-if="illustration"
            :name="illustration"
            :aria-label="illustrationAriaLabel"
          />
          <img
            v-else-if="image"
            :src="image.src"
            :alt="image.alt"
            :width="image.width"
            :height="image.height"
            :data-orientation="portrait ? 'portrait' : null"
            fetchpriority="high"
            decoding="async"
            class="block h-auto w-full max-md:data-[orientation=portrait]:mx-auto max-md:data-[orientation=portrait]:w-1/2"
          />
        </div>
      </template>
    </Hero>

    <HeroSectionArguments
      v-if="title && items.length > 0"
      :items="items"
    />
  </div>
</template>
