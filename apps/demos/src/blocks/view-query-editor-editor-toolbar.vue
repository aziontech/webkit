<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { formatSql } from './view-query-editor.format-sql'
  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'

  export interface EditorToolbarProps {
    /** A query is in flight: Run query spins and the other actions lock. */
    running?: boolean
    /** The history panel is open; while it is closed a History button shows on small screens. */
    historyOpen?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<EditorToolbarProps>(), {
    running: false,
    historyOpen: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    run: [event: MouseEvent]
    templates: []
    'show-history': []
  }>()

  /** The query the editor holds; Prettify rewrites it. */
  const sql = defineModel<string>('sql', { default: '' })

  const { announce } = useAnnouncer()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const prettify = () => {
    sql.value = formatSql(sql.value)
    announce(copy.value.prettified)
  }
</script>

<template>
  <div
    class="flex flex-wrap items-center gapx-(--spacing-xs) bar-md border-b border-(--border-default) px-(--spacing-xs) bar-md"
  >
    <div
      v-if="!historyOpen"
      class="flex shrink-0 md:hidden"
    >
      <Button
        :label="copy.history"
        icon="az az-history"
        variant="outline"
        size="medium"
        @click="emit('show-history')"
      />
    </div>
    <Button
      variant="primary"
      size="medium"
      class="shrink-0"
      icon="az az-play"
      :loading="running"
      :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
      @click="(event: MouseEvent) => emit('run', event)"
    >
      {{ copy.runQuery }}
      <span
        v-if="shortcutsEnabled"
        class="max-lg:hidden pointer-coarse:hidden"
        aria-hidden="true"
      >
        <Kbd
          meta
          key-name="enter"
          size="small"
        />
      </span>
    </Button>
    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Button
        :label="copy.prettify"
        variant="outline"
        size="medium"
        icon="az az-align-left"
        :disabled="running"
        @click="prettify"
      />
      <Button
        :label="copy.templates"
        variant="outline"
        size="medium"
        icon="az az-bolt"
        :disabled="running"
        @click="emit('templates')"
      />
    </div>
  </div>
</template>
