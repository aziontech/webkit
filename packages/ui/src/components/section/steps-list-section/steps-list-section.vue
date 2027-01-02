<script setup lang="ts">
  import { useIntersectionObserver } from '@vueuse/core'
  import { computed, ref, useAttrs, useTemplateRef } from 'vue'

  import type {
    ModuleHeaderAction,
    ModuleHeaderAlign
  } from '../../layout/module-header/module-header.vue'
  import { sectionActions } from '../lib/section-actions'
  import SectionActions from '../parts/section-actions.vue'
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

  /** How the stages are laid out: one numbered row each, or numbered cards side by side. */
  export type StepsListSectionVariant = 'list' | 'card'

  /** The button beside the header: `{ label, href, trailing?, target? }`. */
  export type StepsListSectionAction = ModuleHeaderAction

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
    /** Layout of the stages: `list` stacks one numbered row per stage, `card` sets numbered cards side by side, joined by a rule that fills in when the band scrolls into view. */
    variant?: StepsListSectionVariant
    /** Button beside the header, secondary; shown only with a label and a link. */
    primaryAction?: StepsListSectionAction
  }

  const props = withDefaults(defineProps<StepsListSectionProps>(), {
    anchor: '',
    eyebrow: '',
    title: '',
    description: '',
    titleAlign: 'center',
    steps: () => [],
    ariaLabel: '',
    variant: 'list',
    primaryAction: undefined
  })

  const slots = defineSlots<{
    /** The scene set beside the list from `lg` up and under it below; without it the list runs the full width. */
    scene?(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => String(attrs['data-testid'] ?? 'steps-list-section'))

  const filled = computed(() => props.title.length > 0 && props.steps.length > 0)

  const stepNumber = (index: number) => String(index + 1).padStart(2, '0')

  const headerActions = computed(() => sectionActions(props.primaryAction, undefined))

  const cardsEl = useTemplateRef<HTMLOListElement>('cardsEl')

  const started = ref(false)

  useIntersectionObserver(
    cardsEl,
    ([entry]) => {
      if (!entry) return
      if (entry.isIntersecting && entry.intersectionRatio >= 0.4) started.value = true
      else if (!entry.isIntersecting) started.value = false
    },
    { threshold: [0, 0.4] }
  )

  const emptyCells = (count: number, columns: number) => (columns - (count % columns)) % columns

  const columns = computed(() =>
    emptyCells(props.steps.length, 4) < emptyCells(props.steps.length, 3) ? 4 : 3
  )

  const trailingCells = computed(() => emptyCells(props.steps.length, columns.value))

  const ruleDelay = (index: number) => ({
    '--steps-list-section-rule-delay': `calc(var(--transition-duration-slow-01) * ${index})`
  })

  const CARDS_CLASS =
    'group/steps m-0 grid list-none grid-cols-1 gap-px bg-(--border-default) p-0 md:grid-cols-2 ' +
    'lg:data-[columns=3]:grid-cols-3 lg:data-[columns=4]:grid-cols-4 ' +
    "after:hidden after:bg-(--bg-canvas) after:content-[''] md:max-lg:data-[odd]:after:block " +
    'lg:data-[trailing]:after:block lg:after:col-span-(--steps-list-section-trailing-cells)'

  const RULE_CLASS =
    'absolute inset-0 origin-left scale-x-0 bg-(--primary) transition-transform duration-slow-01 ' +
    'ease-productive-entrance [transition-delay:var(--steps-list-section-rule-delay)] ' +
    'group-data-[started]/steps:scale-x-100 motion-reduce:transition-none rtl:origin-right'
</script>

<template>
  <SectionBand
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="steps-list-section"
    :data-variant="variant"
    :data-scene="slots.scene && variant === 'list' ? '' : undefined"
    :anchor="anchor"
    :label="title"
    :filled="filled"
    :eyebrow="eyebrow"
    :title="title"
    :description="description"
    :align="titleAlign"
    marks="bottom"
  >
    <template
      v-if="headerActions.length"
      #header-actions
    >
      <SectionActions :actions="headerActions" />
    </template>

    <ol
      v-if="variant === 'card'"
      ref="cardsEl"
      :aria-label="ariaLabel || undefined"
      :data-testid="`${testId}__list`"
      :data-columns="columns"
      :data-odd="steps.length % 2 === 1 || null"
      :data-trailing="trailingCells > 0 || null"
      :style="{ '--steps-list-section-trailing-cells': Math.max(trailingCells, 1) }"
      :data-started="started || null"
      data-slot="steps-list-section-list"
      :class="CARDS_CLASS"
    >
      <li
        v-for="(step, index) in steps"
        :key="step.title"
        :data-testid="`${testId}__step`"
        data-slot="steps-list-section-step"
        class="flex min-h-48 min-w-0 flex-col gap-(--spacing-xl) bg-(--bg-canvas) p-(--spacing-xl) lg:p-(--spacing-lg)"
      >
        <div class="flex items-center gap-(--spacing-md)">
          <span
            aria-hidden="true"
            data-slot="steps-list-section-number"
            class="text-big-number-md text-(--text-muted) tabular-nums"
          >
            <bdi>{{ stepNumber(index) }}</bdi>
          </span>
          <span
            v-if="index < steps.length - 1"
            aria-hidden="true"
            data-slot="steps-list-section-rule"
            class="relative -me-(--spacing-lg) hidden h-px flex-1 bg-(--border-default) lg:block"
          >
            <span
              :style="ruleDelay(index)"
              :class="RULE_CLASS"
            />
          </span>
        </div>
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
      v-else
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
            <bdi>{{ stepNumber(index) }}</bdi>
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
