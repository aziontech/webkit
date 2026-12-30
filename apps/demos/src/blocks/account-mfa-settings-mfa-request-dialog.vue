<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog, { type ConfirmDialogVariant } from '@aziontech/ui/confirm-dialog'
  import { ref, watch } from 'vue'

  export interface MfaRequestDialogProps {
    /** The dialog title. */
    title: string
    /** What the action changes and what stays. */
    description: string
    /** The label of the button that confirms. */
    confirmLabel: string
    /** Danger for a change that weakens the sign-in, primary for one that strengthens it. */
    variant?: ConfirmDialogVariant
    /** The request is in flight: the dialog stays open and the confirm button spins; when it ends with no `error`, the dialog closes. */
    loading?: boolean
    /** Why the request was refused, shown in the dialog, which stays open for another try. */
    error?: string
    /** The data already shows the change, so the dialog closes. */
    settled?: boolean
  }

  const props = withDefaults(defineProps<MfaRequestDialogProps>(), {
    variant: 'danger',
    loading: false,
    error: '',
    settled: false
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const failure = ref('')

  watch(open, (isOpen) => {
    if (isOpen) failure.value = ''
  })
  watch([() => props.loading, () => props.error], ([busy, message], [wasBusy]) => {
    failure.value = busy || !open.value ? '' : message
    if (wasBusy && !busy && !message) open.value = false
  })
  watch(
    () => props.settled,
    (settled) => {
      if (settled) open.value = false
    }
  )
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="title"
    :description="description"
    :confirm-label="confirmLabel"
    :variant="variant"
    size="small"
    :loading="loading"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <template
      v-if="failure"
      #default
    >
      <Alert
        severity="danger"
        :label="failure"
      />
    </template>
  </ConfirmDialog>
</template>
