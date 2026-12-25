<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'

  export interface DiscardDialogProps {
    /** The leave guard whose dialog this renders. */
    guard: Pick<
      UseLeaveGuardReturn<unknown>,
      'dialogProps' | 'labels' | 'keepEditing' | 'discardAndLeave'
    >
  }

  defineProps<DiscardDialogProps>()
</script>

<template>
  <ConfirmDialog v-bind="guard.dialogProps.value">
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
