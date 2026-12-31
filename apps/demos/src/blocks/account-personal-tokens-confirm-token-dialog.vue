<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed, watch } from 'vue'

  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './account-personal-tokens.personal-tokens-copy'
  import type { PersonalTokensToken } from './account-personal-tokens.vue'

  export interface ConfirmTokenDialogProps {
    /** What confirming does to the token. */
    action: 'revoke' | 'delete'
    /** The token the dialog asks about; null while nothing is picked. */
    token: PersonalTokensToken | null
    /** The token already stopped working: revoked or past its date. */
    ended?: boolean
    /** The app's own list shows the change; the dialog closes. */
    settled?: boolean
    /** The request is in flight: the confirm button spins and the dialog stays open. */
    loading?: boolean
    /** Why the request was refused; the dialog shows it and stays open. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PersonalTokensCopy>
  }

  const props = withDefaults(defineProps<ConfirmTokenDialogProps>(), {
    ended: false,
    settled: false,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const text = computed(() => {
    const name = props.token?.name ?? ''
    if (props.action === 'revoke')
      return {
        title: copy.value.revokeTitle,
        description: copy.value.revokeDescription(name),
        confirm: copy.value.revokeConfirm
      }
    return {
      title: copy.value.deleteTitle,
      description: props.ended
        ? copy.value.deleteDescription(name)
        : copy.value.deleteLiveDescription(name),
      confirm: copy.value.deleteConfirm
    }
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
    :title="text.title"
    :description="text.description"
    :confirm-label="text.confirm"
    size="small"
    :loading="loading"
    :error="error"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  />
</template>
