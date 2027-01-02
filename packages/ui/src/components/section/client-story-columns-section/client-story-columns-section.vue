<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { safeHref } from '../../../utils/safe-href'
  import type { ThirdPartyLogoTreatment } from '../../content/third-party-logo/third-party-logo.vue'
  import RegistrationFrame from '../../layout/registration-frame/registration-frame.vue'
  import LogoWall from '../../marketing/logo-wall/logo-wall.vue'
  import { LINKED_FILL_CLASS } from '../lib/linked-cell'
  import SectionBand from '../parts/section-band.vue'
  import { brandOf, faceTheme, logoTreatmentOf, MARK_TREATMENT_CLASS } from './lib/cell-face'
  import ClientStoryColumnsSectionRevealList from './parts/client-story-columns-section-reveal-list.vue'

  defineOptions({
    name: 'ClientStoryColumnsSection',
    inheritAttrs: false
  })

  export type { ThirdPartyLogoTreatment }

  /** When a column shows its story: `always` under the face, `hover` only while the card is hovered or focused. */
  export type ClientStoryColumnsSectionReveal = 'always' | 'hover'

  /** Ink of the link text on a brand face. */
  export type ClientStoryColumnsSectionInk = 'dark' | 'light'

  /** The client's brand colours painting one face. */
  export type ClientStoryColumnsSectionBrand = {
    /** CSS colour painting the face. */
    base: string
    /** CSS colour of the glow laid over the face. */
    glow: string
    /** `dark` when the face is light enough that the link text must be dark; otherwise light. */
    ink?: ClientStoryColumnsSectionInk
  }

  /** One featured success story, rendered as a column. */
  export type ClientStoryColumnsSectionCell = {
    /** Client name, used as the mark's alternative text. */
    name: string
    /** URL of the client's mark. */
    logo: string
    /** Destination of the client's success case. */
    href: string
    /** One-line story shown under the face. */
    story: string
    /** Brand colours painting the face; defaults to the client registry's colours for `name`. */
    brand?: ClientStoryColumnsSectionBrand
    /** How the mark is inked on the face; defaults to `knockout` on a face too light for a white mark and `color` otherwise. */
    logoTreatment?: ThirdPartyLogoTreatment
    /** Width of the mark as a share of the card, such as `35%`; read by `reveal="hover"`. */
    logoWidth?: string
  }

  export interface ClientStoryColumnsSectionProps {
    /** In-page id set on the band so a hash link can target it. */
    anchor?: string
    /** Accessible name of the list of stories. */
    ariaLabel?: string
    /** Label the mark face reveals on hover and the link's accessible name. */
    linkLabel?: string
    /**
     * The stories, in order; each is `{ name, logo, href, story, brand?, logoTreatment? }` where `brand`
     * is `{ base, glow, ink? }`, defaulting to the client registry's colours for `name`, and
     * `logoTreatment` is `color`, `monochrome` or `knockout`.
     */
    cells?: ClientStoryColumnsSectionCell[]
    /** When the story shows: `always` under each face, or `hover`, where each card opens to reveal it while hovered or focused and stays open below the large breakpoint. */
    reveal?: ClientStoryColumnsSectionReveal
  }

  const props = withDefaults(defineProps<ClientStoryColumnsSectionProps>(), {
    anchor: '',
    ariaLabel: '',
    linkLabel: '',
    cells: () => [],
    reveal: 'always'
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ clientStoryColumnsSection: en.clientStoryColumnsSection })

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'client-story-columns-section'
  )

  const faceStyle = (cell: ClientStoryColumnsSectionCell): Record<string, string> => {
    const brand = brandOf(cell)
    return {
      '--client-story-columns-section-wall-face':
        `radial-gradient(354px 354px at -15% -15%, ${brand.glow}, transparent 70%), ` +
        `radial-gradient(354px 354px at 45% 115%, ${brand.glow}, transparent 70%), ` +
        `${brand.base}`
    }
  }

  const listName = computed(() => props.ariaLabel || t('clientStoryColumnsSection.list'))
  const story = computed(() => props.linkLabel || t('clientStoryColumnsSection.story'))

  const LOGO_WALL_CLASS =
    '[&_[role=list]]:grid-cols-1! [&_a]:[background:var(--client-story-columns-section-wall-face)] ' +
    'group-hover/card:[&_a]:before:opacity-100 group-has-[a:focus-visible]/card:[&_a]:before:opacity-100 ' +
    'group-hover/card:[&_a>span:first-child]:-translate-y-(--spacing-sm) group-hover/card:[&_a>span:last-child]:translate-y-0 group-hover/card:[&_a>span:last-child]:opacity-100'

  const MARK_IMAGE_CLASS = `h-7 w-auto max-w-full object-contain sm:max-w-40 ${MARK_TREATMENT_CLASS}`

  const STORY_LINK_CLASS = `flex-1 bg-(--bg-canvas) p-(--spacing-lg) group-hover/card:before:opacity-100 group-has-[a:focus-visible]/card:before:opacity-100 ${LINKED_FILL_CLASS}`
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="client-story-columns-section"
    :anchor="anchor"
    :filled="cells.length > 0"
    :framed="reveal !== 'hover'"
    marks="none"
  >
    <ClientStoryColumnsSectionRevealList
      v-if="reveal === 'hover'"
      :cells="cells"
      :list-name="listName"
      :story-label="story"
    />
    <template v-else>
      <ul
        :aria-label="ariaLabel || undefined"
        class="m-0 grid list-none gap-px bg-(--border-default) p-0 md:grid-cols-3"
      >
        <li
          v-for="cell in cells"
          :key="cell.name"
          class="grid"
        >
          <RegistrationFrame
            borders="none"
            marks="all"
          >
            <div class="group/card flex h-full flex-col gap-px bg-(--border-default)">
              <LogoWall
                variant="rectangle"
                :aria-label="cell.name"
                :link-label="linkLabel"
                :items="[{ src: cell.logo, alt: `${cell.name}: ${cell.story}`, href: cell.href }]"
                :style="faceStyle(cell)"
                :data-theme="faceTheme(cell)"
                :class="LOGO_WALL_CLASS"
              >
                <template #mark>
                  <img
                    :src="cell.logo"
                    :alt="cell.name"
                    decoding="async"
                    :data-treatment="logoTreatmentOf(cell)"
                    :class="MARK_IMAGE_CLASS"
                  />
                </template>
              </LogoWall>
              <a
                :href="safeHref(cell.href) ?? undefined"
                tabindex="-1"
                aria-hidden="true"
                :class="STORY_LINK_CLASS"
              >
                <p class="m-0 text-balance text-heading-sm text-(--text-default)">
                  {{ cell.story }}
                </p>
                <span
                  data-slot="story-cue"
                  class="mt-(--spacing-md) flex items-center gap-(--spacing-2xs) text-overline-md whitespace-nowrap text-(--text-muted) uppercase"
                >
                  {{ story }}
                  <i class="az az-arrow-up-right leading-none rtl:-scale-x-100" />
                </span>
              </a>
            </div>
          </RegistrationFrame>
        </li>
      </ul>
    </template>
  </SectionBand>
</template>
