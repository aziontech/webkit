<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'

  export interface ResourceDeleteDialogProps {
    /** The resource name the person types to confirm. */
    name: string
    /** The delete request is in flight: Delete spins. */
    deleting: boolean
    /** Why the delete was refused, shown in place of the warning. */
    deleteError: string
  }

  defineProps<ResourceDeleteDialogProps>()

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    title="Delete resource"
    size="medium"
    confirm-label="Delete resource"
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
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        The selected resource will be deleted, along with its domains and settings.
      </p>
    </div>
  </ConfirmDialog>
</template>
