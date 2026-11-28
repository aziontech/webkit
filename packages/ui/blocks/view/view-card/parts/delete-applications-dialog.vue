<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import type { CardViewApplication } from '../view-card.vue'

  export interface DeleteApplicationsDialogProps {
    /** The applications the dialog deletes. */
    selectedItems: CardViewApplication[]
    /** Disables the Delete trigger. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<DeleteApplicationsDialogProps>(), {
    disabled: false
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const selectedCount = computed(() => props.selectedItems.length)
  const deleteNoun = computed(() =>
    selectedCount.value === 1 ? 'application' : `${selectedCount.value} applications`
  )
  const deleteConsequence = computed(() =>
    selectedCount.value === 1
      ? 'The selected application will be deleted, along with its domains and settings:'
      : 'The selected applications will be deleted, along with their domains and settings:'
  )
  const deletePhrase = computed(() =>
    selectedCount.value === 1 ? (props.selectedItems[0]?.name ?? '') : 'delete'
  )
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="`Delete ${deleteNoun}`"
    size="medium"
    :confirm-label="selectedCount === 1 ? 'Delete application' : 'Delete applications'"
    :confirmation-phrase="deletePhrase"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <template #trigger>
      <Button
        :label="selectedCount ? `Delete (${selectedCount})` : 'Delete'"
        icon="az az-trash"
        variant="outline"
        size="medium"
        :disabled="disabled || !selectedCount"
      />
    </template>
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ deleteConsequence }}
        <bdi class="text-(--text-default)">{{
          selectedItems.map((item) => item.name).join(', ')
        }}</bdi
        >.
      </p>
    </div>
  </ConfirmDialog>
</template>
