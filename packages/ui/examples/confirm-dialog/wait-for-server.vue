<script setup>
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { ref } from 'vue'

  const open = ref(false)
  const deleting = ref(false)
  const error = ref('')
  const tries = ref(0)

  const onConfirm = () => {
    deleting.value = true
    error.value = ''
    setTimeout(() => {
      tries.value += 1
      deleting.value = false
      error.value = tries.value === 1 ? 'The connector was not deleted. Try again.' : ''
    }, 800)
  }
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    title="Delete connector"
    confirm-label="Delete connector"
    warning="This can't be undone."
    :loading="deleting"
    :error="error"
    @confirm="onConfirm"
  >
    <template #trigger>
      <Button
        label="Delete connector"
        variant="danger"
        size="medium"
      />
    </template>
    <p class="m-0 text-body-sm text-(--text-muted)">
      Applications that read from origin-us-east answer with an error until you give them another
      connector.
    </p>
  </ConfirmDialog>
</template>
