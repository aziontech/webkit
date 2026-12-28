<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed, ref, watch } from 'vue'

  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './account-personal-tokens.personal-tokens-copy'
  import type { PersonalTokensToken } from './account-personal-tokens.vue'

  export interface DeleteTokenDialogProps {
    /** The token the dialog deletes; null while nothing is picked. */
    token: PersonalTokensToken | null
    /** The app still lists the token; the dialog closes when it leaves the list. */
    listed?: boolean
    /** The token already stopped working: revoked or past its date. */
    ended?: boolean
    /** The delete request is in flight: Delete token spins and the dialog stays open. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PersonalTokensCopy>
  }

  const props = withDefaults(defineProps<DeleteTokenDialogProps>(), {
    listed: false,
    ended: false,
    deleting: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const description = computed(() => {
    if (!props.token) return ''
    return props.ended
      ? copy.value.deleteDescription(props.token.name)
      : copy.value.deleteLiveDescription(props.token.name)
  })

  const failure = ref('')
  watch(open, (isOpen) => {
    if (isOpen) failure.value = ''
  })
  watch([() => props.deleting, () => props.error], ([busy, message], [wasBusy]) => {
    failure.value = busy || !open.value ? '' : message
    if (wasBusy && !busy && !message) open.value = false
  })
  watch(
    () => props.listed,
    (listed) => {
      if (!listed) open.value = false
    }
  )
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.deleteTitle"
    :description="description"
    :confirm-label="copy.deleteConfirm"
    size="small"
    :loading="deleting"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <template
      v-if="failure"
      #default
    >
      <Alert
        severity="danger"
        :label="failure"
      />
    </template>
  </ConfirmDialog>
</template>
