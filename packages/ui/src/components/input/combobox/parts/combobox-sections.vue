<script setup lang="ts">
  import LazyNodes from '../../../../composables/use-lazy-chunks/lib/lazy-nodes'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import {
    type ComboboxRow,
    type ComboboxSection,
    isDisabledRow,
    optionLabel
  } from '../lib/combobox-rows'
  import type { ComboboxOption } from '../types'

  defineOptions({ name: 'ComboboxSections' })

  interface ComboboxSectionsProps {
    /** The grouped rows to render. */
    sections: ComboboxSection[]
    /** The committed value; its option row is marked selected. */
    selected: string
    /** Id of the highlighted row. */
    activeId?: string
    /** Test id of the host; rows and group titles take it as their prefix. */
    testId: string
    /** Collects the lazy row lists so the host can mount every chunk. */
    setLazy: (el: unknown) => void
  }

  const props = withDefaults(defineProps<ComboboxSectionsProps>(), { activeId: '' })

  const emit = defineEmits<{
    commit: [event: MouseEvent | KeyboardEvent, row: ComboboxRow]
    hover: [row: ComboboxRow]
  }>()

  defineSlots<{
    /** Replaces the content of one option row. */
    option(props: { option: ComboboxOption; active: boolean; selected: boolean }): unknown
  }>()

  const { t } = useTranslate({ combobox: en.combobox })

  const isSelected = (row: ComboboxRow) =>
    row.kind === 'option' && row.option.value === props.selected

  const OPTION_CLASS =
    'flex min-h-8 cursor-pointer select-none items-center gap-(--spacing-sm) rounded-(--shape-control) border-y border-transparent bg-clip-padding ' +
    'forced-colors:border-y-0 px-(--spacing-sm) py-(--spacing-2xs) text-start text-label-sm text-(--text-default) transition-colors duration-150 ease-out ' +
    'hover:bg-(--bg-hover) ' +
    'data-[active]:bg-(--bg-hover) ' +
    'data-[selected]:bg-(--bg-selected) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled) data-[disabled]:hover:bg-transparent ' +
    'motion-reduce:transition-none pointer-coarse:min-h-11'
</script>

<template>
  <li
    v-for="section in sections"
    :key="section.id"
    role="presentation"
    class="flex flex-col"
  >
    <span
      v-if="section.title"
      :id="section.id"
      class="flex min-h-7 items-center px-(--spacing-sm) text-label-sm text-(--text-muted)"
      :data-testid="`${testId}__group`"
      ><bdi>{{ section.title }}</bdi></span
    >
    <ul
      :role="section.title ? 'group' : 'presentation'"
      :aria-labelledby="section.title ? section.id : undefined"
      class="m-0 flex list-none flex-col p-0"
    >
      <LazyNodes
        :ref="setLazy"
        :row-height="32"
      >
        <li
          v-for="row in section.rows"
          :id="row.id"
          :key="row.id"
          role="option"
          tabindex="-1"
          :aria-selected="isSelected(row)"
          :aria-disabled="isDisabledRow(row) || undefined"
          :data-active="(activeId === row.id && !isDisabledRow(row)) || null"
          :data-selected="isSelected(row) || null"
          :data-disabled="isDisabledRow(row) || null"
          :data-type="row.kind"
          :data-testid="`${testId}__option`"
          :class="OPTION_CLASS"
          @click="emit('commit', $event, row)"
          @keydown.enter.prevent="emit('commit', $event, row)"
          @mousemove="emit('hover', row)"
        >
          <template v-if="row.kind === 'option'">
            <slot
              name="option"
              :option="row.option"
              :active="activeId === row.id"
              :selected="isSelected(row)"
            >
              <span class="min-w-0 flex-1 truncate"
                ><bdi>{{ optionLabel(row.option) }}</bdi></span
              >
              <span
                v-if="row.option.description"
                class="shrink-0 truncate text-label-sm text-(--text-muted)"
                >{{ row.option.description }}</span
              >
            </slot>
            <i
              v-if="isSelected(row)"
              class="az az-check shrink-0 text-body-xs text-(--text-default)"
              aria-hidden="true"
            />
          </template>
          <template v-else>
            <i
              class="az az-plus shrink-0 text-body-xs text-(--text-muted)"
              aria-hidden="true"
            />
            <span class="min-w-0 flex-1 truncate">{{
              t('combobox.useValue', { value: row.value })
            }}</span>
          </template>
        </li>
      </LazyNodes>
    </ul>
  </li>
</template>
