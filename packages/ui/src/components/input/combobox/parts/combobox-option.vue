<script setup lang="ts">
  import { computed } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { type ComboboxRow, isDisabledRow, optionLabel } from '../lib/combobox-rows'
  import type { ComboboxOption, ComboboxOptionRender } from '../types'

  defineOptions({ name: 'ComboboxOption' })

  interface ComboboxOptionProps {
    /** The row this option renders. */
    row: ComboboxRow
    /** The row is the committed value. */
    selected: boolean
    /** Whether a row id is the highlighted row, read here so only the rows it leaves and enters re-render. */
    activeRow: (id: string) => boolean
    /** Renders the host's option slot, which then replaces the option content; omitted without one. */
    renderOption?: ComboboxOptionRender
    /** Test id of the option. */
    testId: string
  }

  const props = defineProps<ComboboxOptionProps>()

  const emit = defineEmits<{
    commit: [event: MouseEvent | KeyboardEvent, row: ComboboxRow]
    hover: [row: ComboboxRow]
  }>()

  const { t } = useTranslate({ combobox: en.combobox })

  const active = computed(() => props.activeRow(props.row.id))
  const disabled = computed(() => isDisabledRow(props.row))

  const OptionOutlet = (outlet: { option: ComboboxOption }): unknown =>
    props.renderOption?.({ option: outlet.option, active: active.value, selected: props.selected })

  const OPTION_CLASS =
    'group/option flex min-h-8 cursor-pointer select-none items-center gap-(--spacing-sm) rounded-(--shape-control) border-y border-transparent bg-clip-padding ' +
    'forced-colors:border-y-0 px-(--spacing-sm) py-(--spacing-2xs) text-start text-label-sm text-(--text-default) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'hover:bg-(--bg-hover) ' +
    'data-[active]:bg-(--bg-hover) ' +
    'data-[selected]:bg-(--bg-selected) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled) data-[disabled]:hover:bg-transparent ' +
    'motion-reduce:transition-none pointer-coarse:min-h-11'
</script>

<template>
  <li
    :id="row.id"
    role="option"
    tabindex="-1"
    :aria-selected="selected"
    :aria-disabled="disabled || undefined"
    :data-active="(active && !disabled) || null"
    :data-selected="selected || null"
    :data-disabled="disabled || null"
    :data-type="row.kind"
    :data-testid="testId"
    :class="OPTION_CLASS"
    @click="emit('commit', $event, row)"
    @keydown.enter.prevent="emit('commit', $event, row)"
    @mousemove="emit('hover', row)"
  >
    <template v-if="row.kind === 'option'">
      <OptionOutlet
        v-if="renderOption"
        :option="row.option"
      />
      <template v-else>
        <span class="min-w-0 flex-1 truncate"><bdi>{{ optionLabel(row.option) }}</bdi></span>
        <span
          v-if="row.option.description"
          class="shrink-0 truncate text-label-sm text-(--text-muted) group-data-[disabled]/option:text-(--text-disabled)"
          >{{ row.option.description }}</span
        >
      </template>
      <i
        v-if="selected"
        class="az az-check shrink-0 text-body-xs text-(--text-default) group-data-[disabled]/option:text-(--text-disabled)"
        aria-hidden="true"
      />
    </template>
    <template v-else>
      <i
        class="az az-plus shrink-0 text-body-xs text-(--text-muted) group-data-[disabled]/option:text-(--text-disabled)"
        aria-hidden="true"
      />
      <span class="min-w-0 flex-1 truncate">{{
        t('combobox.useValue', { value: row.value })
      }}</span>
    </template>
  </li>
</template>
