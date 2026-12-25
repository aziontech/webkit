<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import ListState from '@aziontech/ui/list-state'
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
    /** Icon class shown before each row whose resource names no icon of its own. */
    icon: string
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
    'grid w-full min-w-0 flex-1 grid-cols-1 gap-(--layout-group-gap) ' +
    '@min-[40rem]/dashboard:grid-cols-2 @min-[64rem]/dashboard:grid-cols-3 @min-[80rem]/dashboard:min-h-0 @min-[80rem]/dashboard:grid-cols-5 ' +
    '@min-[80rem]/dashboard:data-[columns=2]:grid-cols-2 @min-[80rem]/dashboard:data-[columns=3]:grid-cols-3 @min-[80rem]/dashboard:data-[columns=4]:grid-cols-4 ' +
    '[--content-enter-delay:var(--transition-duration-fast-01)]'

  const PANEL_CLASS =
    'flex min-w-0 flex-col gap-(--spacing-xs) @min-[40rem]/dashboard:col-span-(--home-panel-span-sm) ' +
    '@min-[64rem]/dashboard:col-span-(--home-panel-span-lg) @min-[80rem]/dashboard:min-h-0 ' +
    '@min-[80rem]/dashboard:col-span-(--home-panel-span-xl)'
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
      :class="PANEL_CLASS"
      :style="spanStyle(panel.key)"
    >
      <div class="flex min-h-(--height-control-sm) items-center justify-between gap-(--spacing-xs)">
        <h2 class="text-label-sm text-(--text-default)">{{ panel.label }}</h2>
        <Link
          v-if="panel.path"
          :href="panel.path"
          :label="copy.viewAll"
          :aria-label="copy.viewAllAriaLabel(panel.noun)"
          size="small"
        />
      </div>

      <div
        class="flex min-w-0 flex-1 flex-col @min-[80rem]/dashboard:min-h-0 @min-[80rem]/dashboard:overflow-y-auto @min-[80rem]/dashboard:overscroll-contain"
      >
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
          <Item.List
            v-else-if="!(loading && !panel.recent) && panel.resources.length"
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
                  <span
                    class="flex shrink-0 items-center justify-center"
                    aria-hidden="true"
                  >
                    <i
                      :class="panel.recent ? panel.icon : resource.icon || panel.icon"
                      class="text-body-md leading-none text-(--text-muted)"
                    />
                  </span>
                  <span
                    v-if="panel.recent"
                    class="min-w-(--size-24) shrink-0 text-body-sm text-(--text-muted)"
                    >{{ resource.typeLabel }} /</span
                  >
                  <span
                    class="min-w-0 truncate text-label-md text-(--text-default)"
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

          <ListState
            v-else
            key="panel-state"
            class="flex-1"
            size="medium"
            :loading="loading && !panel.recent"
            :count="panel.resources.length"
            :empty-title="panel.recent ? copy.recentsEmptyTitle : copy.panelEmptyTitle(panel.noun)"
            :empty-description="
              panel.recent ? copy.recentsEmptyDescription : copy.panelEmptyDescription(panel.label)
            "
          >
            <template #loading>
              <div class="flex flex-col gap-(--spacing-xs)">
                <Skeleton
                  v-for="line in 3"
                  :key="line"
                  height="2rem"
                />
              </div>
            </template>
          </ListState>
        </Transition>
      </div>
    </div>
  </section>
</template>
