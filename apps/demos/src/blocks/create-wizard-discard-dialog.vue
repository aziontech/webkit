<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'
  import { computed } from 'vue'

  export interface DiscardDialogProps {
    /** The unsaved-changes guard whose leave dialog this renders. */
    guard: Pick<
      UseUnsavedChangesReturn<unknown>,
      'dialogProps' | 'labels' | 'keepEditing' | 'discardAndLeave'
    >
    /** Replaces the built-in message of the dialog. */
    description?: string
  }

  const props = withDefaults(defineProps<DiscardDialogProps>(), { description: '' })

  const dialogProps = computed(() =>
    props.description
      ? { ...props.guard.dialogProps.value, description: props.description }
      : props.guard.dialogProps.value
  )
</script>

<template>
  <ConfirmDialog v-bind="dialogProps">
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="guard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
