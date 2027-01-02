<script setup>
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import { ref } from 'vue'

  const asking = ref(false)
  const deleting = ref(false)
  const deleted = ref(false)

  const items = [
    { value: 'edit', label: 'Edit', icon: 'az az-pencil' },
    { value: 'delete', label: 'Delete', icon: 'az az-trash', severity: 'danger' }
  ]

  const onSelect = (event, value) => {
    if (value === 'delete') asking.value = true
  }
  const onConfirm = () => {
    deleting.value = true
    setTimeout(() => {
      deleting.value = false
      deleted.value = true
    }, 800)
  }
</script>

<template>
  <p
    v-if="deleted"
    class="m-0 text-body-sm text-(--text-muted)"
  >
    shop.example.com was deleted.
  </p>
  <ResourceActions
    v-else
    name="shop.example.com"
    :items="items"
    @select="onSelect"
  />
  <ConfirmDialog
    v-model:open="asking"
    title="Delete shop.example.com?"
    description="The domain stops answering at once."
    confirm-label="Delete domain"
    :loading="deleting"
    @confirm="onConfirm"
  />
</template>
