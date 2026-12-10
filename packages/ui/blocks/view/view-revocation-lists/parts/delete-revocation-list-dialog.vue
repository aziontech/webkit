<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { countLabel } from '../lib/revocation-status'
  import type { RevocationList } from '../view-revocation-lists.vue'

  export interface DeleteRevocationListDialogProps {
    /** The list the dialog deletes; null while nothing is picked. */
    list: RevocationList | null
    /** The delete request is in flight: Delete spins and the dialog stays open. */
    deleting?: boolean
    /** Why the delete was refused, shown in place of the warning. */
    error?: string
  }

  const props = withDefaults(defineProps<DeleteRevocationListDialogProps>(), {
    deleting: false,
    error: ''
  })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatNumber, formatList } = useLocale()

  const consequence = computed(() => {
    const list = props.list
    if (!list) return ''
    const revoked = countLabel(list.revokedCount, 'certificate', 'certificates', formatNumber)
    if (!list.usedBy.length)
      return `No workload checks client certificates against it, so nothing stops rejecting the ${revoked} it revokes.`
    const names = formatList(list.usedBy.map((workload) => workload.name))
    const verb = list.usedBy.length === 1 ? 'stops' : 'stop'
    return `${names} ${verb} rejecting the ${revoked} it revokes, and accept those client certificates again.`
  })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    title="Delete revocation list"
    size="medium"
    confirm-label="Delete revocation list"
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
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">{{ consequence }}</p>
    </div>
  </ConfirmDialog>
</template>
