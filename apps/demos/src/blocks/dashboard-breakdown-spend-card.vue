<script setup lang="ts">
  import ChartCard from '@aziontech/ui/chart-card'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'

  import { useNarrowViewport } from './dashboard-breakdown.use-narrow-viewport'

  export interface SpendCardProps {
    /** Columns of the 12-column grid the card spans. */
    span: number
    /** The card title; its lower case names the card in the error alert. */
    title: string
    /** One sentence on what the card shows. */
    hint: string
    /** The chart forms of the header toggle; empty hides it. */
    forms?: ToggleGroupOption[]
    /** Export CSV can run. */
    exportable: boolean
    /** Why the period could not load; shows a danger alert with Retry. */
    error: string
  }

  const props = withDefaults(defineProps<SpendCardProps>(), { forms: () => [] })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const form = defineModel<string>('form', { default: '' })

  defineSlots<{ default(): unknown }>()

  const narrow = useNarrowViewport('(width < 40rem)')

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
        <ChartCard.Title>{{ title }}</ChartCard.Title>
        <Hint :content="hint" />
      </span>
      <ChartCard.Action>
        <div
          v-if="forms.length"
          class="hidden sm:flex"
        >
          <ToggleGroup
            v-model="form"
            :options="forms"
            size="small"
            :aria-label="`Chart form for ${title}`"
          />
        </div>
        <DropdownMenu
          side="bottom"
          align="end"
          @select="onSelect"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-ellipsis"
              variant="outline"
              size="small"
              :aria-label="`More options for ${title}`"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group
            v-if="narrow && forms.length"
            label="Chart form"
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
              label="Export CSV"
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
