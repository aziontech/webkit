<script setup lang="ts">
  import LazyNodes from '../../../../composables/use-lazy-chunks/lib/lazy-nodes'
  import type { ComboboxRow, ComboboxSection } from '../lib/combobox-rows'
  import type { ComboboxOptionRender } from '../types'
  import ComboboxOption from './combobox-option.vue'

  defineOptions({ name: 'ComboboxSections' })

  interface ComboboxSectionsProps {
    /** The grouped rows to render. */
    sections: ComboboxSection[]
    /** The committed value; its option row is marked selected. */
    selected: string
    /** Whether a row id is the highlighted row; only the option rows call it. */
    activeRow: (id: string) => boolean
    /** Renders the host's option slot, which then replaces the content of every option row. */
    renderOption?: ComboboxOptionRender
    /** Test id of the host; rows and group titles take it as their prefix. */
    testId: string
    /** Collects the lazy row list of each section, by section id, so the host can mount every chunk. */
    setLazy: (key: string, el: unknown) => void
  }

  const props = defineProps<ComboboxSectionsProps>()

  const emit = defineEmits<{
    commit: [event: MouseEvent | KeyboardEvent, row: ComboboxRow]
    hover: [row: ComboboxRow]
  }>()

  const isSelected = (row: ComboboxRow) =>
    row.kind === 'option' && row.option.value === props.selected

  const onCommit = (event: MouseEvent | KeyboardEvent, row: ComboboxRow) =>
    emit('commit', event, row)
  const onHover = (row: ComboboxRow) => emit('hover', row)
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
      class="flex min-h-(--height-control-sm) items-center px-(--spacing-sm) text-label-sm text-(--text-muted)"
      :data-testid="`${testId}__group`"
      ><bdi>{{ section.title }}</bdi></span
    >
    <ul
      :role="section.title ? 'group' : 'presentation'"
      :aria-labelledby="section.title ? section.id : undefined"
      class="m-0 flex list-none flex-col p-0"
    >
      <LazyNodes
        :ref="(el) => setLazy(section.id, el)"
        :row-height="32"
      >
        <ComboboxOption
          v-for="row in section.rows"
          :key="row.id"
          :row="row"
          :selected="isSelected(row)"
          :active-row="activeRow"
          :render-option="renderOption"
          :test-id="`${testId}__option`"
          @commit="onCommit"
          @hover="onHover"
        />
      </LazyNodes>
    </ul>
  </li>
</template>
