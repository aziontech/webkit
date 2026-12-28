<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import type { QueryEditorDeletion } from './view-query-editor.use-query-editor-deletes'

  export interface QueryDeleteDialogProps {
    /** The table, the rows or the past query the dialog deletes; null while nothing is picked. */
    deletion: QueryEditorDeletion | null
    /** The delete request is in flight: Delete spins and the dialog stays open. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<QueryDeleteDialogProps>(), {
    deleting: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const text = computed(() => {
    const deletion = props.deletion
    if (deletion?.type === 'rows') {
      const count = deletion.rows.length
      return {
        title: copy.value.deleteRowsTitle(count),
        description: copy.value.deleteRowsDescription(count, deletion.table.name),
        confirm: copy.value.deleteRowsConfirm(count)
      }
    }
    if (deletion?.type === 'query')
      return {
        title: copy.value.deleteQuery,
        description: copy.value.deleteQueryDescription,
        confirm: copy.value.deleteQuery
      }
    return {
      title: copy.value.deleteTable,
      description: copy.value.deleteTableDescription(deletion?.table),
      confirm: copy.value.deleteTable
    }
  })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="text.title"
    :description="text.description"
    :confirm-label="text.confirm"
    :loading="deleting"
    :confirmation-phrase="deletion?.type === 'table' ? deletion.table.name : ''"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <template
      v-if="error"
      #default
    >
      <Alert
        severity="danger"
        :label="error"
      />
    </template>
  </ConfirmDialog>
</template>
