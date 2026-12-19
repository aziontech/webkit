<script setup lang="ts">
  import { computed, defineAsyncComponent, ref, useAttrs } from 'vue'

  import type { ConsoleMockupName } from '../../content/console-mockup/console-mockup.vue'
  import Illustration from '../../content/illustration/illustration.vue'
  import CardGrid from '../../layout/card-grid/card-grid.vue'
  import CardGridCell from '../../layout/card-grid/card-grid-cell/card-grid-cell.vue'
  import MediaTile from '../../marketing/media-tile/media-tile.vue'
  import SectionBand from '../parts/section-band.vue'

  defineOptions({
    name: 'FeatureTilesSection',
    inheritAttrs: false
  })

  const ConsoleMockup = defineAsyncComponent(
    () => import('../../content/console-mockup/console-mockup.vue')
  )

  /** Layout of the grid. */
  export type FeatureTilesSectionVariant = 'artwork' | 'illustrated'

  /** One reason, rendered as a frame cell. */
  export type FeatureTilesSectionTile = {
    /** Heading of the tile, the run-in lead of its caption. */
    title: string
    /** One sentence continuing the caption after the lead. */
    description: string
    /** Name of the product visual (a `ConsoleMockup` widget) drawn above the caption; it plays its beat while the pointer is over the tile and wins over `illustration`. */
    widget?: ConsoleMockupName
    /** Registry name of the illustration drawn fluid above the caption when the tile has no widget; illustrations are deprecated. */
    illustration?: string
    /** Scale of the illustration inside its frame, around its centre. */
    scale?: number
  }

  export interface FeatureTilesSectionProps {
    /** Layout of the grid: `artwork` is four columns with marks on every corner, `illustrated` three columns with marks on the bottom rule. */
    variant?: FeatureTilesSectionVariant
    /** In-page id set on the band so a `#hash` link can scroll to it. */
    anchor?: string
    /** Eyebrow above the section title. */
    eyebrow?: string
    /** Headline of the band, rendered by the centered section title as its `h2`; the band renders no header when empty. */
    title?: string
    /** Supporting sentence under the headline. */
    description?: string
    /**
     * The tiles rendered as frame cells, in order; each is `{ title, description, widget?,
     * illustration?, scale? }` where `widget` is a `ConsoleMockup` name drawn above the caption,
     * `illustration` a registry name drawn fluid above the caption when there is no widget, and
     * `scale` the illustration's media scale.
     */
    tiles?: FeatureTilesSectionTile[]
  }

  withDefaults(defineProps<FeatureTilesSectionProps>(), {
    variant: 'artwork',
    anchor: '',
    eyebrow: '',
    title: '',
    description: '',
    tiles: () => []
  })

  const attrs = useAttrs()

  const hovered = ref<string | null>(null)

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'feature-tiles-section'
  )
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="feature-tiles-section"
    :data-variant="variant"
    :anchor="anchor"
    :label="title"
    :filled="tiles.length > 0"
    :eyebrow="eyebrow"
    :title="title"
    :description="description"
    :marks="variant === 'artwork' ? 'all' : 'bottom'"
  >
    <CardGrid
      flush
      variant="frame"
      :columns="variant === 'artwork' ? 4 : 3"
    >
      <CardGridCell
        v-for="tile in tiles"
        :key="tile.title"
        variant="canvas"
        :padded="false"
      >
        <MediaTile
          v-if="tile.widget"
          key="media-tile-widget"
          variant="plain"
          :title="tile.title"
          :description="tile.description"
          fluid
          @pointerenter="hovered = tile.title"
          @pointerleave="hovered = null"
        >
          <template #media>
            <div
              :data-variant="variant"
              class="flex w-full items-center justify-center overflow-hidden data-[variant=artwork]:aspect-170/128"
            >
              <ConsoleMockup
                :name="tile.widget"
                :hovered="hovered === tile.title"
                :cursor="false"
              />
            </div>
          </template>
        </MediaTile>
        <MediaTile
          key="media-tile-1"
          v-else-if="tile.illustration"
          variant="plain"
          :title="tile.title"
          :description="tile.description"
          :media-scale="tile.scale ?? 1"
          fluid
        >
          <template #media>
            <div
              v-if="variant === 'artwork'"
              class="aspect-170/128"
            >
              <Illustration
                :name="tile.illustration"
                class="h-full!"
              />
            </div>
            <Illustration
              v-else
              :name="tile.illustration"
            />
          </template>
        </MediaTile>
        <MediaTile
          key="media-tile-2"
          v-else
          variant="plain"
          :title="tile.title"
          :description="tile.description"
        />
      </CardGridCell>
    </CardGrid>
  </SectionBand>
</template>
