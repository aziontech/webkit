<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'
  import type { CardViewApplication } from './view-card.vue'

  export interface DeleteApplicationsDialogProps {
    /** The applications the dialog deletes. */
    selectedItems: CardViewApplication[]
    /** Disables the Delete trigger. */
    disabled?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<DeleteApplicationsDialogProps>(), {
    disabled: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))

  const selectedCount = computed(() => props.selectedItems.length)
  const deletePhrase = computed(() =>
    selectedCount.value === 1 ? (props.selectedItems[0]?.name ?? '') : copy.value.deletePhrase
  )
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.deleteTitle(selectedCount)"
    size="medium"
    :confirm-label="copy.deleteConfirm(selectedCount)"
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
        severity="warning"
        :label="copy.deleteWarning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ copy.deleteConsequence(selectedCount) }}
        <bdi class="text-(--text-default)">{{
          selectedItems.map((item) => item.name).join(', ')
        }}</bdi
        >.
      </p>
    </div>
  </ConfirmDialog>
</template>
