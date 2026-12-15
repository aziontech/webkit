<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { NETWORK_LISTS_COPY, type NetworkListsCopy } from './view-network-lists.network-lists-copy'
  import type { NetworkList } from './view-network-lists.vue'

  export interface DeleteNetworkListDialogProps {
    /** The list the dialog deletes; null while nothing is picked. */
    list: NetworkList | null
    /** The delete request is in flight: Delete spins and the dialog stays open. */
    deleting?: boolean
    /** Why the delete was refused, shown in place of the warning. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<NetworkListsCopy>
  }

  const props = withDefaults(defineProps<DeleteNetworkListDialogProps>(), {
    deleting: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<NetworkListsCopy>(() => ({ ...NETWORK_LISTS_COPY, ...props.labels }))
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.deleteNetworkList"
    size="medium"
    :confirm-label="copy.deleteNetworkList"
    :loading="deleting"
    :confirmation-phrase="list?.name ?? ''"
    @confirm="(event: Event) => emit('confirm', event)"
  >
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
      <p class="m-0 text-body-sm text-(--text-muted)">{{ copy.deleteConsequence }}</p>
    </div>
  </ConfirmDialog>
</template>
