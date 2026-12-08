<script setup lang="ts">
  import { useIntersectionObserver } from '@vueuse/core'
  import { computed, ref, useAttrs, useTemplateRef } from 'vue'

  import Button from '../../actions/button/button.vue'
  import FrameBox from '../../layout/frame-box/frame-box.vue'
  import CardGrid, { type CardGridColumns } from '../../marketing/card-grid/card-grid.vue'
  import CardGridCell from '../../marketing/card-grid/card-grid-cell/card-grid-cell.vue'
  import SectionModule from '../../marketing/section-module/section-module.vue'
  import SectionTitle from '../../marketing/section-title/section-title.vue'

  defineOptions({
    name: 'StepGrid',
    inheritAttrs: false
  })

  /** One step of the process, numbered by its position. */
  export type StepGridItem = {
    /** The step's name, set as an overline and rendered as its h3. */
    title: string
    /** One sentence explaining the step. */
    description: string
  }

  /** The button beside the section title. */
  export type StepGridAction = {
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
    /** The steps, in order, each numbered by its position; each item is `{ title, description }`. */
    items?: StepGridItem[]
    /** In-page id set on the band's root, so a hash link can target it. */
    anchor?: string
    /** Overline above the section title. */
    eyebrow?: string
    /** Headline of the band, rendered by the section title as its `h2`. */
    title?: string
    /** Supporting sentence under the headline. */
    description?: string
    /** Button beside the headline; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent. */
    primaryAction?: StepGridAction
  }

  const props = withDefaults(defineProps<Props>(), {
    items: () => [],
    anchor: '',
    eyebrow: '',
    title: '',
    description: '',
    primaryAction: undefined
  })

  const attrs = useAttrs()
  const track = useTemplateRef<HTMLDivElement>('track')

  const started = ref(false)

  useIntersectionObserver(
    track,
    ([entry]) => {
      if (!entry) return
      if (entry.isIntersecting && entry.intersectionRatio >= 0.4) started.value = true
      else if (!entry.isIntersecting) started.value = false
    },
    { threshold: [0, 0.4] }
  )

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'sections-step-grid'
  )

  const hasItems = computed(() => props.items.length > 0)

  const hasTitle = computed(() => props.title.length > 0)

  const action = computed(() =>
    props.primaryAction?.label && props.primaryAction.href ? props.primaryAction : null
  )

  const emptyCells = (count: number, columns: number) => (columns - (count % columns)) % columns

  const columns = computed<CardGridColumns>(() =>
    emptyCells(props.items.length, 4) < emptyCells(props.items.length, 3) ? 4 : 3
  )

  const stepNumber = (index: number) => String(index + 1).padStart(2, '0')

  const ruleDelay = (segments: number) => ({
    '--step-delay': `calc(var(--transition-duration-slow-01) * ${segments})`
  })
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
      v-if="hasItems"
      :divided="false"
      :padded="false"
    >
      <template
        v-if="hasTitle"
        #header
      >
        <SectionTitle
          kind="horizontal"
          size="large"
          :eyebrow="eyebrow"
          :title="title"
          :description="description"
        >
          <template
            v-if="action"
            #actions
          >
            <Button
              :label="action.label"
              :href="action.href"
              :target="action.target"
              kind="secondary"
              size="large"
              :icon="action.trailing ? 'pi pi-chevron-right' : ''"
              icon-position="trailing"
              :animated="Boolean(action.trailing)"
              data-testid="sections-step-grid-primary-action"
            />
          </template>
        </SectionTitle>
      </template>

      <FrameBox
        flush
        borders="y"
        marks="bottom"
      >
        <div
          ref="track"
          :data-started="started || null"
          class="group/steps"
        >
          <CardGrid
            flush
            kind="frame"
            :columns="columns"
          >
            <CardGridCell
              v-for="(item, index) in items"
              :key="`${index}-${item.title}`"
              kind="canvas"
            >
              <article class="flex h-full min-h-48 flex-col gap-(--spacing-xl)">
                <div class="relative flex items-center gap-(--spacing-md)">
                  <span
                    v-if="index > 0"
                    aria-hidden="true"
                    class="absolute right-[calc(100%+var(--spacing-md))] top-1/2 hidden h-0.5 w-[calc(var(--spacing-xl)-var(--spacing-md))] -translate-y-1/2 border-t border-(--border-default) lg:block"
                  >
                    <span
                      :style="ruleDelay(index * 2 - 1)"
                      class="absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-(--primary) group-data-[started]/steps:scale-x-100 motion-safe:group-data-[started]/steps:transition-[scale] motion-safe:group-data-[started]/steps:duration-slow-01 motion-safe:group-data-[started]/steps:ease-linear motion-safe:group-data-[started]/steps:[transition-delay:var(--step-delay)] motion-reduce:transition-none"
                    />
                  </span>
                  <span class="text-big-number-md tabular-nums text-(--text-muted)">
                    {{ stepNumber(index) }}
                  </span>
                  <span
                    v-if="index < items.length - 1"
                    aria-hidden="true"
                    class="relative -mr-(--spacing-xl) hidden h-0.5 flex-1 border-t border-(--border-default) lg:block"
                  >
                    <span
                      :style="ruleDelay(index * 2)"
                      class="absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-(--primary) group-data-[started]/steps:scale-x-100 motion-safe:group-data-[started]/steps:transition-[scale] motion-safe:group-data-[started]/steps:duration-slow-01 motion-safe:group-data-[started]/steps:ease-linear motion-safe:group-data-[started]/steps:[transition-delay:var(--step-delay)] motion-reduce:transition-none"
                    />
                  </span>
                </div>
                <div class="flex flex-col gap-(--spacing-sm)">
                  <h3 class="m-0 text-overline-md uppercase text-(--text-muted)">
                    {{ item.title }}
                  </h3>
                  <p class="m-0 text-pretty text-body-lg text-(--text-default)">
                    {{ item.description }}
                  </p>
                </div>
              </article>
            </CardGridCell>
          </CardGrid>
        </div>
      </FrameBox>
    </SectionModule>
  </section>
</template>
