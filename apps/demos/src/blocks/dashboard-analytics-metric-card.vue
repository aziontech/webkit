<script setup lang="ts">
  import ChartCard from '@aziontech/ui/chart-card'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import InputGroup from '@aziontech/ui/input-group-root'
  import Link from '@aziontech/ui/link'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'

  /** The change tag in a card header. */
  export interface MetricCardVariation {
    /** The change, written with its sign. */
    label: string
    /** Success for a rise, danger for a fall. */
    severity: TagSeverity
    /** The arrow glyph. */
    icon: string
  }

  /** From which width the header tags and the form toggle show. */
  export type MetricCardFit = 'wide' | 'xl' | 'sm'

  export interface MetricCardProps {
    /** Columns of the 12-column grid the card spans. */
    span: number
    /** The card title. */
    title: string
    /** One sentence that defines the metric, shown in a Hint beside the title; empty hides the Hint. */
    hint?: string
    /** The aggregation, written as muted text beside the title. */
    aggregation?: string
    /** The change tag; null hides it. */
    variation?: MetricCardVariation | null
    /** The chart forms of the toggle; empty hides it. */
    forms?: ToggleGroupOption[]
    /** Marks the header actions as the ones of a full-width card. */
    wide?: boolean
    /** From which width the header tags and the toggle show. */
    fit?: MetricCardFit
    /** Shows the Expand button. */
    expandable?: boolean
    /** Disables the Expand button. */
    blank?: boolean
    /** Disables Download CSV. */
    exportDisabled?: boolean
    /** Why the card could not load; the card shows a quiet band in place of its content, and the page alert carries the message. */
    error?: string
    /** Text of the footer link; empty hides the footer. */
    footerLabel?: string
    /** Target of the footer link. */
    footerHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<MetricCardProps>(), {
    hint: '',
    aggregation: '',
    variation: null,
    forms: () => [],
    wide: false,
    fit: 'wide',
    expandable: true,
    blank: false,
    exportDisabled: false,
    error: '',
    footerLabel: '',
    footerHref: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    expand: [event: MouseEvent]
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const form = defineModel<string>('form', { default: '' })

  defineSlots<{ default(): unknown }>()

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))
</script>

<template>
  <ChartCard :span="span">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 flex-auto items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ title }}</ChartCard.Title>
        <Hint
          v-if="hint"
          :content="hint"
        />
      </span>
      <ChartCard.Action>
        <span
          :data-wide="wide ? '' : undefined"
          class="hidden items-center gap-(--spacing-xs) @min-[40rem]/dashboard:flex"
          :class="{
            '@min-[64rem]/dashboard:hidden @min-[80rem]/dashboard:flex': fit !== 'sm',
            'data-wide:@min-[64rem]/dashboard:flex': fit === 'wide'
          }"
        >
          <span
            class="text-label-sm text-(--text-muted)"
            data-testid="metric-card__aggregation"
            >{{ aggregation || copy.sum }}</span
          >
          <Tag
            v-if="variation"
            :label="variation.label"
            :severity="variation.severity"
            :icon="variation.icon"
            size="small"
          />
          <ToggleGroup
            v-if="forms.length"
            v-model="form"
            :options="forms"
            size="small"
            :aria-label="copy.chartFormFor(title)"
          />
        </span>
        <div class="shrink-0">
          <component
            :is="expandable ? InputGroup : 'div'"
            v-bind="expandable ? { size: 'small' } : {}"
          >
            <Tooltip
              v-if="expandable"
              :content="copy.expand"
            >
              <IconButton
                icon="az az-app-window"
                variant="ghost"
                size="small"
                :aria-label="copy.expandCard(title)"
                :disabled="blank"
                @click="(event: MouseEvent) => emit('expand', event)"
              />
            </Tooltip>
            <DropdownMenu
              side="bottom"
              align="end"
              @select="(event, value) => emit('select', event, value)"
            >
              <DropdownMenu.Trigger>
                <IconButton
                  icon="az az-ellipsis"
                  :variant="expandable ? 'ghost' : 'outline'"
                  size="small"
                  :aria-label="copy.moreOptionsFor(title)"
                />
              </DropdownMenu.Trigger>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="query"
                  :label="copy.copyQuery"
                />
                <DropdownMenu.Item
                  value="export"
                  :label="copy.exportCsv"
                  :disabled="exportDisabled"
                />
              </DropdownMenu.Group>
            </DropdownMenu>
          </component>
        </div>
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <slot v-else />
    </ChartCard.Content>
    <ChartCard.Footer v-if="footerLabel">
      <Link
        :label="footerLabel"
        :href="footerHref"
        size="medium"
      />
    </ChartCard.Footer>
  </ChartCard>
</template>
