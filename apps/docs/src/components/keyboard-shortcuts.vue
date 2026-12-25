<script setup lang="ts">
  import DataTable from '@aziontech/ui/data-table'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import Switch from '@aziontech/ui/switch'
  import type { TableColumn } from '@aziontech/ui/table'
  import { computed } from 'vue'

  import { messages } from '../lib/i18n'
  import { settings } from '../lib/settings'

  const t = messages

  type Shortcut = { id: string; action: string; apple: string[]; other: string[] }

  const shortcuts = computed<Shortcut[]>(() => [
    { id: 'close', action: t.keyClose, apple: ['Esc'], other: ['Esc'] },
    { id: 'submit', action: t.keySubmit, apple: ['Enter'], other: ['Enter'] },
    {
      id: 'submit-multiline',
      action: t.keySubmitMultiline,
      apple: ['⌘', 'Enter'],
      other: ['Ctrl', 'Enter']
    },
    { id: 'save', action: t.keySave, apple: ['⌘', 'S'], other: ['Ctrl', 'S'] },
    { id: 'palette', action: t.keyPalette, apple: ['⌘', 'K'], other: ['Ctrl', 'K'] },
    { id: 'search', action: t.keySearch, apple: ['/'], other: ['/'] },
    { id: 'help', action: t.keyHelp, apple: ['?'], other: ['?'] },
    { id: 'move', action: t.keyMove, apple: ['↑', '↓'], other: ['↑', '↓'] },
    { id: 'open', action: t.keyOpen, apple: ['Enter'], other: ['Enter'] },
    { id: 'select', action: t.keySelect, apple: ['Space'], other: ['Space'] },
    { id: 'delete', action: t.keyDelete, apple: ['Delete'], other: ['Delete'] }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'action', header: t.keyAction, principal: true, grow: 3, resizable: false },
    { accessorKey: 'apple', header: t.keyApple, sortable: false, resizable: false },
    { accessorKey: 'other', header: t.keyOther, sortable: false, resizable: false }
  ]
</script>

<template>
  <section class="flex max-w-4xl flex-col gap-(--spacing-sm)">
    <h2 class="text-heading-sm text-(--text-default)">{{ t.keyTableTitle }}</h2>
    <p class="text-body-sm text-(--text-muted)">{{ t.keyTableNote }}</p>
    <Field orientation="horizontal">
      <Switch v-model="settings.shortcuts" />
      <Field.Content>
        <Field.Label>{{ t.keyShortcuts }}</Field.Label>
        <Field.Description>{{ t.keyShortcutsNote }}</Field.Description>
      </Field.Content>
    </Field>
    <DataTable
      :data="shortcuts"
      :columns="columns"
      bordered
      wrap-lines
      stackable
      :aria-label="t.keyTableTitle"
    >
      <template #cell-apple="{ row }">
        <span class="inline-flex items-center gap-(--spacing-2xs)">
          <Kbd
            v-for="key in row.apple"
            :key="key"
            size="small"
            >{{ key }}</Kbd
          >
        </span>
      </template>
      <template #cell-other="{ row }">
        <span class="inline-flex items-center gap-(--spacing-2xs)">
          <Kbd
            v-for="key in row.other"
            :key="key"
            size="small"
            >{{ key }}</Kbd
          >
        </span>
      </template>
    </DataTable>
  </section>
</template>
