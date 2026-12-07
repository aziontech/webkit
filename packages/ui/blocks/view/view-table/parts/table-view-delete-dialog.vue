<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'

  export interface TableViewDeleteDialogProps {
    /** The dialog title and its confirm label. */
    title: string
    /** What deleting removes. */
    body: string
    /** The name to type to confirm. */
    phrase: string
    /** The delete is in flight. */
    deleting: boolean
    /** Why the delete was refused. */
    error: string
  }

  defineProps<TableViewDeleteDialogProps>()

  const open = defineModel<boolean>('open', { default: false })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="title"
    size="medium"
    :confirm-label="title"
    :loading="deleting"
    :confirmation-phrase="phrase"
    @confirm="(event: Event) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="error"
        key="delete-error"
        severity="danger"
        :label="error"
      />
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">{{ body }}</p>
    </div>
  </ConfirmDialog>
</template>
