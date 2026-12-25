<script setup lang="ts">
  import ChartCard from '@aziontech/ui/chart-card'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  import { BREAKDOWN_COPY, type BreakdownCopy } from './dashboard-breakdown.breakdown-copy'

  export interface SpendCardProps {
    /** Columns of the 12-column grid the card spans. */
    span: number
    /** The card title. */
    title: string
    /** One sentence on what the card shows. */
    hint: string
    /** The chart forms of the header toggle; empty hides it. */
    forms?: ToggleGroupOption[]
    /** Download CSV can run. */
    exportable: boolean
    /** Why the period could not load; the card shows a quiet band in place of its content, and the page alert carries the message. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BreakdownCopy>
  }

  const props = withDefaults(defineProps<SpendCardProps>(), {
    forms: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const form = defineModel<string>('form', { default: '' })

  defineSlots<{ default(): unknown }>()

  const copy = computed<BreakdownCopy>(() => ({ ...BREAKDOWN_COPY, ...props.labels }))

  const headerFormsEl = ref<HTMLElement | null>(null)
  const formsInMenu = ref(false)

  const onMenuOpen = (open: boolean) => {
    if (open) formsInMenu.value = headerFormsEl.value?.getClientRects().length === 0
  }

  const FORM_PREFIX = 'form:'

  const onSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    const picked =
      typeof value === 'string' && value.startsWith(FORM_PREFIX)
        ? props.forms.find((option) => `${FORM_PREFIX}${option.value}` === value)
        : undefined
    if (picked) form.value = String(picked.value)
    else emit('select', event, value)
  }
</script>

<template>
  <ChartCard :span="span">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 flex-1 items-center gap-(--spacing-2xs)">
        <ChartCard.Title class="grow-0">{{ title }}</ChartCard.Title>
        <Hint :content="hint" />
      </span>
      <ChartCard.Action>
        <div
          v-if="forms.length"
          ref="headerFormsEl"
          class="hidden @min-[40rem]/dashboard:flex"
        >
          <ToggleGroup
            v-model="form"
            :options="forms"
            size="small"
            :aria-label="copy.chartFormFor(title)"
          />
        </div>
        <DropdownMenu
          side="bottom"
          align="end"
          @update:open="onMenuOpen"
          @select="onSelect"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-ellipsis"
              variant="outline"
              size="small"
              :aria-label="copy.moreOptionsFor(title)"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group
            v-if="formsInMenu && forms.length"
            :label="copy.chartForm"
          >
            <DropdownMenu.Item
              v-for="option in forms"
              :key="String(option.value)"
              type="radio"
              :value="`${FORM_PREFIX}${option.value}`"
              :label="String(option.label ?? option.value)"
              :selected="form === String(option.value)"
            />
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="export"
              :label="copy.exportCsv"
              :disabled="!exportable"
            />
          </DropdownMenu.Group>
        </DropdownMenu>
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
  </ChartCard>
</template>
