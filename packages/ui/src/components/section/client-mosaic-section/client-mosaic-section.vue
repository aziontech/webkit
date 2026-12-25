<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import ThirdPartyLogo, {
    type ThirdPartyLogoTreatment,
    type ThirdPartyLogoVariant
  } from '../../content/third-party-logo/third-party-logo.vue'
  import BentoGrid from '../../layout/bento-grid/bento-grid.vue'
  import BentoGridCell from '../../layout/bento-grid/bento-grid-cell/bento-grid-cell.vue'
  import Link from '../../navigation/link/link.vue'
  import { linkedCell } from '../lib/linked-cell'
  import SectionBand from '../parts/section-band.vue'
  import { trailingSpans } from './lib/trailing-spans'

  defineOptions({
    name: 'ClientMosaicSection',
    inheritAttrs: false
  })

  export type { ThirdPartyLogoTreatment }

  /** The fill of a cell face. */
  export type ClientMosaicSectionFill = 'canvas' | 'surface' | 'white' | 'primary'

  /** A story cell: a photograph, the client mark, one line of its result and a case study link. */
  export type ClientMosaicSectionStory = {
    /** Source of the client mark. */
    logo: string
    /** Accessible name of the client mark. */
    logoAlt: string
    /** Source of the decorative photograph behind the story; without one the story sits on its fill. */
    photo?: string
    /** One line of the client's result. */
    text: string
    /** Destination of the case study link. */
    href: string
    /** Fill of the cell face. */
    fill?: ClientMosaicSectionFill
    /** How the client mark is inked. */
    logoTreatment?: ThirdPartyLogoTreatment
    /** Draws the client mark one step taller, for a stacked lockup. */
    stacked?: boolean
  }

  /** A mark cell: only the client's linked logo on a chosen fill. */
  export type ClientMosaicSectionLogo = {
    /** Source of the client mark. */
    logo: string
    /** Accessible name of the client mark. */
    logoAlt: string
    /** Destination of the mark link. */
    href: string
    /** Fill of the cell face. */
    fill?: ClientMosaicSectionFill
    /** How the client mark is inked. */
    logoTreatment?: ThirdPartyLogoTreatment
  }

  /** How many grid tracks a cell spans across or down. */
  export type ClientMosaicSectionSpan = '1' | '2'

  /** One cell of the ordered mosaic: a story cell when it has `text`, a mark cell otherwise. */
  export type ClientMosaicSectionCell = {
    /** Source of the client mark. */
    logo: string
    /** Accessible name of the client mark. */
    logoAlt: string
    /** Destination of the case study link, or of the mark link in a mark cell. */
    href: string
    /** One line of the client's result; a cell with text is a story cell. */
    text?: string
    /** Source of the decorative photograph behind a story cell. */
    photo?: string
    /** Grid columns the cell spans; defaults to one. */
    span?: ClientMosaicSectionSpan
    /** Grid rows the cell spans; defaults to one. */
    rows?: ClientMosaicSectionSpan
    /** Fill of the cell face; defaults to `canvas`. */
    fill?: ClientMosaicSectionFill
    /** How the client mark is inked; defaults to `knockout` on a `white` or `primary` fill and `monochrome` on the others. */
    logoTreatment?: ThirdPartyLogoTreatment
    /** Draws the mark one step taller, for a stacked lockup that is squarer than a wordmark. */
    stacked?: boolean
  }

  export interface ClientMosaicSectionProps {
    /** In-page id set on the band so a hash link can target it. */
    anchor?: string
    /** Accessible name of the grid. */
    ariaLabel?: string
    /** Label of the link under every story. */
    linkLabel?: string
    /** The story cells, in order; the first spans two columns and two rows, the rest one column and two rows. */
    stories?: ClientMosaicSectionStory[]
    /** The mark cells, in order; each one is a single cell linked to its client. */
    logos?: ClientMosaicSectionLogo[]
    /** The cells in placement order, story and mark cells interleaved, each with its own `span` and `rows`; when set it replaces `stories` and `logos`. */
    cells?: ClientMosaicSectionCell[]
  }

  const props = withDefaults(defineProps<ClientMosaicSectionProps>(), {
    anchor: '',
    ariaLabel: '',
    linkLabel: '',
    stories: () => [],
    logos: () => [],
    cells: () => []
  })

  const attrs = useAttrs()

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'client-mosaic-section'
  )

  const placed = computed<ClientMosaicSectionCell[]>(() => {
    if (props.cells.length > 0) return props.cells
    return [
      ...props.stories.map((story, index) => ({
        ...story,
        span: index === 0 ? ('2' as const) : ('1' as const),
        rows: '2' as const,
        fill: story.fill ?? 'surface'
      })),
      ...props.logos
    ]
  })

  const hasContent = computed(() => placed.value.length > 0)

  const loneOnPhone = computed<Set<number>>(() => {
    const lone = new Set<number>()
    let column = 0
    placed.value.forEach((cell, index) => {
      const wide = Boolean(cell.text) || cell.span === '2'
      if (wide && column === 1) lone.add(index - 1)
      column = wide ? 0 : (column + 1) % 2
    })
    if (column === 1) lone.add(placed.value.length - 1)
    return lone
  })

  const tabletSpans = computed(() =>
    trailingSpans(
      placed.value.map((cell) => ({
        width: cell.text || cell.span === '2' ? 2 : 1,
        height: cell.rows === '2' ? 2 : 1
      })),
      4
    )
  )

  const treatmentOf = (cell: ClientMosaicSectionCell): ThirdPartyLogoTreatment =>
    cell.logoTreatment ??
    (cell.fill === 'white' || cell.fill === 'primary' ? 'knockout' : 'monochrome')

  const inkOf = (cell: ClientMosaicSectionCell): ThirdPartyLogoVariant => {
    return treatmentOf(cell)
  }

  const CELL_CLASS =
    'min-h-[clamp(180px,18vw,240px)] max-md:data-[span=2]:col-span-full max-md:data-[lone]:col-span-full max-lg:data-[cell=story]:col-span-2 ' +
    'md:max-lg:data-[tablet-span=2]:col-span-2 md:max-lg:data-[tablet-span=3]:col-span-3 md:max-lg:data-[tablet-span=4]:col-span-4'

  const STORY_CELL_CLASS =
    'relative flex h-full min-w-0 flex-col justify-between gap-(--spacing-xl) overflow-hidden p-(--spacing-xl) ' +
    'data-[fill=canvas]:bg-(--bg-canvas) data-[fill=primary]:bg-(--primary) ' +
    'data-[fill=surface]:bg-(--bg-surface) data-[fill=white]:bg-(--bg-surface) ' +
    'data-[ink=primary]:[--ring-color:var(--primary-foreground)] data-[ink=primary]:[--text-default:var(--primary-foreground)] ' +
    'data-[ink=primary]:[--text-link:var(--primary-foreground)] data-[ink=primary]:[--text-link-hover:var(--primary-foreground)]'

  const STORY_SCRIM_CLASS =
    'absolute inset-0 z-0 ' +
    '[background-image:linear-gradient(to_top,var(--bg-canvas)_0%,color-mix(in_srgb,var(--bg-canvas)_90%,transparent)_38%,color-mix(in_srgb,var(--bg-canvas)_46%,transparent)_70%,color-mix(in_srgb,var(--bg-canvas)_16%,transparent)_100%)]'

  const LOGO_CELL_LINK_CLASS =
    'flex h-full min-w-0 flex-col items-center justify-center overflow-hidden p-(--spacing-xl) ' +
    'data-[fill=canvas]:bg-(--bg-canvas) data-[fill=surface]:bg-(--bg-surface) data-[fill=white]:bg-(--bg-surface) ' +
    'data-[fill=primary]:bg-(--primary) data-[fill=primary]:before:hidden data-[fill=primary]:hover:brightness-90 data-[fill=primary]:focus-visible:brightness-90'
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :anchor="anchor"
    :data-testid="testId"
    data-slot="client-mosaic-section"
    :label="ariaLabel"
    :filled="hasContent"
  >
    <BentoGrid
      flush
      :columns="4"
      :mobile-columns="2"
    >
      <BentoGridCell
        v-for="(cell, index) in placed"
        :key="`${cell.href}-${index}`"
        :span="cell.span ?? '1'"
        :rows="cell.rows ?? '1'"
        variant="none"
        :padded="false"
        :data-cell="cell.text ? 'story' : 'logo'"
        :data-lone="loneOnPhone.has(index) || null"
        :data-tablet-span="tabletSpans.get(index)"
        :class="CELL_CLASS"
      >
        <div
          v-if="cell.text"
          :data-fill="cell.fill ?? 'canvas'"
          :data-ink="cell.fill === 'primary' && !cell.photo ? 'primary' : undefined"
          :data-theme="cell.fill === 'white' ? 'light' : undefined"
          :class="STORY_CELL_CLASS"
        >
          <template v-if="cell.photo">
            <img
              :src="cell.photo"
              alt=""
              aria-hidden="true"
              decoding="async"
              loading="lazy"
              class="absolute inset-0 z-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              :class="STORY_SCRIM_CLASS"
            />
          </template>
          <ThirdPartyLogo
            :name="cell.logoAlt"
            :src="cell.logo"
            :variant="inkOf(cell)"
            :data-treatment="treatmentOf(cell)"
            :data-stacked="cell.stacked || undefined"
            class="z-10 h-6 max-w-32 self-start data-[stacked]:h-9"
          />
          <div class="relative z-10 flex flex-col items-start gap-(--spacing-md)">
            <p
              :data-lead="cell.span === '2' || null"
              class="m-0 text-(--text-default) text-body-lg data-[lead]:text-heading-md"
            >
              {{ cell.text }}
            </p>
            <Link
              :label="linkLabel"
              :aria-label="linkLabel ? `${linkLabel}, ${cell.logoAlt}` : undefined"
              :href="cell.href"
            />
          </div>
        </div>
        <a
          v-else
          v-bind="linkedCell({ href: cell.href })"
          :aria-label="cell.logoAlt"
          :data-fill="cell.fill ?? 'canvas'"
          :data-theme="cell.fill === 'white' ? 'light' : undefined"
          :class="LOGO_CELL_LINK_CLASS"
        >
          <ThirdPartyLogo
            :name="cell.logoAlt"
            :src="cell.logo"
            :variant="inkOf(cell)"
            :data-treatment="treatmentOf(cell)"
            :data-stacked="cell.stacked || undefined"
            class="z-10 h-8 max-w-36 data-[stacked]:h-12"
          />
        </a>
      </BentoGridCell>
    </BentoGrid>
  </SectionBand>
</template>
