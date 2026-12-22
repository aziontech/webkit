<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { REVOCATION_LISTS_COPY, type RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
  import { countLabel } from './view-revocation-lists.revocation-status'
  import type { RevocationList } from './view-revocation-lists.vue'

  export interface DeleteRevocationListDialogProps {
    /** The list the dialog deletes; null while nothing is picked. */
    list: RevocationList | null
    /** The delete request is in flight: Delete spins and the dialog stays open. */
    deleting?: boolean
    /** Why the delete was refused, shown in place of the warning. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RevocationListsCopy>
  }

  const props = withDefaults(defineProps<DeleteRevocationListDialogProps>(), {
    deleting: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatNumber, formatList } = useLocale()
  const copy = computed<RevocationListsCopy>(() => ({ ...REVOCATION_LISTS_COPY, ...props.labels }))

  const consequence = computed(() => {
    const list = props.list
    if (!list) return ''
    const revoked = countLabel(list.revokedCount, copy.value.certificateNoun, formatNumber)
    if (!list.usedBy.length) return copy.value.deleteConsequenceUnused(revoked)
    const names = formatList(list.usedBy.map((workload) => workload.name))
    return copy.value.deleteConsequence(names, list.usedBy.length, revoked, list.revokedCount)
  })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.deleteRevocationList"
    size="medium"
    :confirm-label="copy.deleteRevocationList"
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
      <p class="m-0 text-body-sm text-(--text-muted)">{{ consequence }}</p>
    </div>
  </ConfirmDialog>
</template>
