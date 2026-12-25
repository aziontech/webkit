<script setup lang="ts">
  import ChartCard from '@aziontech/ui/chart-card'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { SECURITY_COPY, type SecurityCopy } from './dashboard-security.security-copy'

  /** The change tag beside the Sum tag. */
  export interface SecurityCardChange {
    /** The change, written with its sign. */
    label: string
    /** Danger for a rise, success for a fall. */
    severity: TagSeverity
    /** The arrow glyph. */
    icon: string
  }

  export interface SecurityCardProps {
    /** Columns of the 12-column grid the card spans. */
    span: number
    /** The card title. */
    title: string
    /** One sentence on what the card counts. */
    hint: string
    /** The change tag; null hides it. */
    change: SecurityCardChange | null
    /** The chart forms of the toggle; empty hides it. */
    forms?: ToggleGroupOption[]
    /** Marks the header actions as the ones of a full-width card. */
    wide?: boolean
    /** The period is loading or failed; Expand and the menu are disabled. */
    blocked: boolean
    /** Why the period could not load; the card shows a quiet band in place of its content, and the page alert carries the message. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SecurityCopy>
  }

  const props = withDefaults(defineProps<SecurityCardProps>(), {
    forms: () => [],
    wide: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    expand: [event: MouseEvent]
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const form = defineModel<string>('form', { default: '' })

  defineSlots<{ default(): unknown }>()

  const copy = computed<SecurityCopy>(() => ({ ...SECURITY_COPY, ...props.labels }))

  const menuOptions = computed(() => [
    { value: 'query', label: copy.value.copyQuery },
    { value: 'export', label: copy.value.exportCsv }
  ])
</script>

<template>
  <ChartCard :span="span">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 flex-1 items-center gap-(--spacing-2xs)">
        <ChartCard.Title class="grow-0">{{ title }}</ChartCard.Title>
        <Hint :content="hint" />
      </span>
      <ChartCard.Action>
        <span
          :data-wide="wide ? '' : undefined"
          class="hidden items-center gap-(--spacing-xs) @min-[40rem]/dashboard:flex @min-[64rem]/dashboard:hidden @min-[80rem]/dashboard:flex data-wide:@min-[64rem]/dashboard:flex"
        >
          <span class="text-label-sm text-(--text-muted)">{{ copy.sum }}</span>
          <Tag
            v-if="change"
            :label="change.label"
            :severity="change.severity"
            :icon="change.icon"
            size="small"
          />
          <ToggleGroup
            v-if="forms.length"
            v-model="form"
            :options="forms"
            size="small"
            :aria-label="copy.chartForm(title)"
          />
        </span>
        <div class="shrink-0">
          <div class="flex items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-md)">
            <Tooltip :content="copy.expand">
              <IconButton
                icon="az az-app-window"
                variant="outline"
                size="small"
                :aria-label="copy.expandCard(title)"
                :disabled="blocked"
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
                  variant="outline"
                  size="small"
                  :aria-label="copy.moreOptions(title)"
                  :disabled="blocked"
                />
              </DropdownMenu.Trigger>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  v-for="option in menuOptions"
                  :key="option.value"
                  :value="option.value"
                  :label="option.label"
                />
              </DropdownMenu.Group>
            </DropdownMenu>
          </div>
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
  </ChartCard>
</template>
