<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { TABLE_COPY, type TableCopy } from './table-view.table-copy'

  export interface ResourceDeleteDialogProps {
    /** The resource name the person types to confirm. */
    name: string
    /** The delete request is in flight: Delete spins. */
    deleting: boolean
    /** Why the delete was refused, shown in place of the warning. */
    deleteError: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TableCopy>
  }

  const props = withDefaults(defineProps<ResourceDeleteDialogProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.deleteTitle"
    size="medium"
    :confirm-label="copy.deleteConfirm"
    :loading="deleting"
    :confirmation-phrase="name"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="deleteError"
        key="delete-error"
        severity="danger"
        :label="deleteError"
      />
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        :label="copy.deleteWarning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ copy.deleteConsequence }}
      </p>
    </div>
  </ConfirmDialog>
</template>
