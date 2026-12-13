<script setup lang="ts">
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy } from './dashboard-home.home-copy'
  import type { HomeDashboardResource } from './dashboard-home.vue'

  /** One resource panel of the grid. */
  export interface HomePanel {
    /** Stable key. */
    key: string
    /** The panel heading. */
    label: string
    /** The heading as a noun inside a sentence, written by hand. */
    noun: string
    /** The page the heading links to; empty shows plain text. */
    path: string
    /** The panel lists recently opened resources. */
    recent: boolean
    /** The rows carry the project preset icon. */
    marked: boolean
    /** The rows. */
    resources: HomeDashboardResource[]
  }

  export interface HomePanelsProps {
    /** The panels, in the order they render. */
    panels: HomePanel[]
    /** The rows are loading. */
    loading: boolean
    /** Why the rows could not load; empty shows the rows. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<HomePanelsProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const columns = computed(() =>
    props.panels.reduce((total, panel) => total + (panel.recent ? 2 : 1), 0)
  )

  const fillRow = (run: number, columns: number) => {
    const rest = run % columns
    return rest === 0 ? 1 : columns - rest + 1
  }

  const spans = computed(() => {
    const result: Record<string, { sm: number; lg: number; xl: number }> = {}
    let run: string[] = []
    const close = () => {
      const last = run.at(-1)
      if (last) result[last] = { sm: fillRow(run.length, 2), lg: fillRow(run.length, 3), xl: 1 }
      run = []
    }
    for (const panel of props.panels) {
      if (panel.recent) {
        close()
        result[panel.key] = { sm: 2, lg: 3, xl: 2 }
      } else {
        result[panel.key] = { sm: 1, lg: 1, xl: 1 }
        run.push(panel.key)
      }
    }
    close()
    return result
  })

  const spanStyle = (key: string) => ({
    '--home-panel-span-sm': spans.value[key]?.sm ?? 1,
    '--home-panel-span-lg': spans.value[key]?.lg ?? 1,
    '--home-panel-span-xl': spans.value[key]?.xl ?? 1
  })

  const CARD_GRID_CLASS =
    'mt-(--spacing-lg) grid w-full min-w-0 grid-cols-1 gap-(--layout-group-gap) ' +
    'sm:grid-cols-2 lg:grid-cols-3 xl:min-h-0 xl:flex-1 xl:grid-cols-5 xl:gap-(--layout-section-gap) ' +
    'xl:data-[columns=2]:grid-cols-2 xl:data-[columns=3]:grid-cols-3 xl:data-[columns=4]:grid-cols-4 ' +
    '[--content-enter-delay:var(--transition-duration-fast-01)]'
</script>

<template>
  <section
    :class="CARD_GRID_CLASS"
    :data-columns="columns"
    :aria-label="copy.resources"
  >
    <div
      v-for="panel in panels"
      :key="panel.key"
      class="flex min-w-0 flex-col gap-(--spacing-xs) sm:col-span-(--home-panel-span-sm) lg:col-span-(--home-panel-span-lg) xl:min-h-0 xl:col-span-(--home-panel-span-xl)"
      :style="spanStyle(panel.key)"
    >
      <div class="flex min-h-(--size-6) items-center justify-between gap-(--spacing-xs)">
        <h2 class="text-label-sm text-(--text-default)">{{ panel.label }}</h2>
        <Link
          v-if="panel.path"
          :href="panel.path"
          :label="copy.viewAll"
          :aria-label="copy.viewAllAriaLabel(panel.noun)"
          size="small"
          icon="az az-chevron-right"
        />
      </div>

      <div class="min-w-0 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:overscroll-contain">
        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <div
            v-if="error && !panel.recent"
            data-slot="unavailable-band"
            aria-hidden="true"
            class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
          />
          <div
            v-else-if="loading && !panel.recent"
            key="panel-loading"
            class="flex flex-col gap-(--spacing-xs)"
          >
            <Skeleton
              v-for="line in 3"
              :key="line"
              height="2rem"
            />
          </div>
          <Item.List
            v-else-if="panel.resources.length"
            key="panel-rows"
          >
            <Item
              v-for="resource in panel.resources"
              :key="resource.href"
              :href="resource.href"
              size="small"
            >
              <Item.Content>
                <Item.Title class="w-full">
                  <template v-if="panel.recent">
                    <span
                      class="flex shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      <i class="az az-history text-body-xs leading-none text-(--text-muted)" />
                    </span>
                    <span class="min-w-(--size-24) shrink-0 text-body-sm text-(--text-muted)"
                      >{{ resource.typeLabel }} /</span
                    >
                  </template>

                  <span
                    v-else-if="panel.marked"
                    class="flex shrink-0 items-center justify-center"
                    aria-hidden="true"
                  >
                    <i
                      v-if="resource.presetIcon"
                      :class="resource.presetIcon"
                      class="text-body-lg leading-none"
                      :title="resource.presetLabel"
                    />
                  </span>
                  <span
                    class="min-w-0 text-label-md wrap-break-word text-(--text-default)"
                    dir="auto"
                  >
                    {{ resource.name }}
                  </span>
                </Item.Title>
              </Item.Content>

              <Item.Actions>
                <i
                  class="az az-chevron-right shrink-0 text-body-xs text-(--text-muted) rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </Item.Actions>
            </Item>
          </Item.List>

          <EmptyState
            v-else
            size="small"
            :title="panel.recent ? copy.recentsEmptyTitle : copy.panelEmptyTitle(panel.noun)"
            :description="
              panel.recent ? copy.recentsEmptyDescription : copy.panelEmptyDescription(panel.label)
            "
          />
        </Transition>
      </div>
    </div>
  </section>
</template>
