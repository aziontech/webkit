<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import { onScopeDispose, ref } from 'vue'

  import EditDeleteDialog from '../edit-delete-dialog.vue'
  import { sampleResourceName } from '../sample'

  const open = ref(false)
  const loading = ref(false)
  let deleteTimer: ReturnType<typeof setTimeout> | undefined

  onScopeDispose(() => clearTimeout(deleteTimer))

  const onDelete = () => {
    loading.value = true
    clearTimeout(deleteTimer)
    deleteTimer = setTimeout(() => {
      loading.value = false
    }, 600)
  }
</script>

<template>
  <div
    data-block="edit/edit-delete-dialog"
    class="layout-boundary flex min-h-0 flex-1 flex-col gap-(--layout-group-gap)"
  >
    <PageHeader
      title="Settings"
      :description="`General settings of ${sampleResourceName}.`"
      size="small"
    />

    <Item variant="outline">
      <Item.Content>
        <Item.Title>Delete resource</Item.Title>
        <p
          data-slot="item-description"
          class="text-balance text-body-sm text-(--text-muted)"
        >
          Permanently removes
          <span class="whitespace-nowrap text-label-code-sm">{{ sampleResourceName }}</span> and all
          associated settings. This cannot be undone.
        </p>
      </Item.Content>

      <Item.Actions>
        <EditDeleteDialog
          v-model:open="open"
          :name="sampleResourceName"
          :loading="loading"
          docs-href="https://example.com/docs"
          @delete="onDelete"
        >
          <template #trigger>
            <Button
              label="Delete resource"
              variant="danger"
              size="medium"
              icon="az az-trash"
            />
          </template>
        </EditDeleteDialog>
      </Item.Actions>
    </Item>
  </div>
</template>
