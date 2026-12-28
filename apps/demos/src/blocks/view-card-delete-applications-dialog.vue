<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'
  import type { CardViewApplication } from './view-card.vue'

  export interface DeleteApplicationsDialogProps {
    /** The selected applications, counted on the Delete trigger. */
    selectedItems: CardViewApplication[]
    /** The applications the open dialog deletes, as selected when it opened. */
    pending: CardViewApplication[]
    /** Disables the Delete trigger. */
    disabled?: boolean
    /** The delete request is in flight: Delete spins and the dialog stays open. */
    deleting?: boolean
    /** Why the delete was refused, shown in place of the warning. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<DeleteApplicationsDialogProps>(), {
    disabled: false,
    deleting: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))

  const selectedCount = computed(() => props.selectedItems.length)
  const pendingCount = computed(() => props.pending.length)
  const deletePhrase = computed(() =>
    pendingCount.value === 1 ? (props.pending[0]?.name ?? '') : copy.value.deletePhrase
  )
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.deleteTitle(pendingCount)"
    :confirm-label="copy.deleteConfirm(pendingCount)"
    :loading="deleting"
    :confirmation-phrase="deletePhrase"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <template #trigger>
      <Button
        :label="selectedCount ? copy.deleteCount(selectedCount) : copy.delete"
        icon="az az-trash"
        variant="outline"
        size="medium"
        :disabled="disabled || !selectedCount"
      />
    </template>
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
        :label="copy.deleteWarning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ copy.deleteConsequence(pendingCount) }}
        <bdi class="text-(--text-default)">{{ pending.map((item) => item.name).join(', ') }}</bdi>.
      </p>
    </div>
  </ConfirmDialog>
</template>
