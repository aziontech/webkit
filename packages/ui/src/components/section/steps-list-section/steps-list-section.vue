<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import type { ModuleHeaderAlign } from '../../layout/module-header/module-header.vue'
  import SectionBand from '../parts/section-band.vue'

  defineOptions({
    name: 'StepsListSection',
    inheritAttrs: false
  })

  export type { ModuleHeaderAlign }

  /** One stage of the process, rendered as a numbered row. */
  export type StepsListSectionStep = {
    /** The stage's name. */
    title: string
    /** What happens during the stage, in one sentence. */
    description: string
  }

  export interface StepsListSectionProps {
    /** In-page id set on the band so a `#hash` link can scroll to it. */
    anchor?: string
    /** Eyebrow above the headline. */
    eyebrow?: string
    /** Headline of the band and the name of its region; the band renders nothing without it. */
    title?: string
    /** Supporting sentence of the headline. */
    description?: string
    /** Placement of the header: `center`, `start`, or `split` with the description beside the headline. */
    titleAlign?: ModuleHeaderAlign
    /** The stages, in order; each is `{ title, description }` and renders as one numbered row. The band renders nothing without steps. */
    steps?: StepsListSectionStep[]
    /** Accessible name of the ordered list; empty leaves the list unnamed inside the named band. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<StepsListSectionProps>(), {
    anchor: '',
    eyebrow: '',
    title: '',
    description: '',
    titleAlign: 'center',
    steps: () => [],
    ariaLabel: ''
  })

  const slots = defineSlots<{
    /** The scene set beside the list from `lg` up and under it below; without it the list runs the full width. */
    scene?(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => String(attrs['data-testid'] ?? 'steps-list-section'))

  const filled = computed(() => props.title.length > 0 && props.steps.length > 0)

  const stepNumber = (index: number) => String(index + 1).padStart(2, '0')
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="steps-list-section"
    :data-scene="slots.scene ? '' : undefined"
    :anchor="anchor"
    :label="title"
    :filled="filled"
    :eyebrow="eyebrow"
    :title="title"
    :description="description"
    :align="titleAlign"
    marks="bottom"
  >
    <div
      :data-scene="slots.scene ? '' : undefined"
      class="grid gap-px bg-(--border-default) lg:data-[scene]:grid-cols-2"
    >
      <ol
        :aria-label="ariaLabel || undefined"
        :data-testid="`${testId}__list`"
        data-slot="steps-list-section-list"
        class="m-0 grid min-w-0 list-none grid-cols-[auto_1fr] gap-x-(--spacing-xl) divide-y divide-(--border-default) bg-(--bg-canvas) p-0"
      >
        <li
          v-for="(step, index) in steps"
          :key="step.title"
          :data-testid="`${testId}__step`"
          data-slot="steps-list-section-step"
          class="col-span-2 grid grid-cols-subgrid items-start p-(--spacing-xl) lg:p-(--spacing-lg)"
        >
          <span
            aria-hidden="true"
            data-slot="steps-list-section-number"
            class="text-big-number-md text-(--text-muted) tabular-nums"
          >
            {{ stepNumber(index) }}
          </span>
          <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
            <h3 class="m-0 text-heading-xs text-balance text-(--text-default) lg:text-heading-sm">
              {{ step.title }}
            </h3>
            <p class="m-0 text-body-md text-pretty text-(--text-muted)">
              {{ step.description }}
            </p>
          </div>
        </li>
      </ol>
      <div
        v-if="slots.scene"
        :data-testid="`${testId}__scene`"
        data-slot="steps-list-section-scene"
        class="flex min-w-0 bg-(--bg-surface)"
      >
        <slot name="scene" />
      </div>
    </div>
  </SectionBand>
</template>
