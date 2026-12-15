<script setup lang="ts">
  import { computed } from 'vue'

  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './account-personal-tokens.personal-tokens-copy'
  import type { PersonalTokensSecret } from './account-personal-tokens.vue'
  import SecretOnce from './account-personal-tokens-secret-once.vue'

  export interface TokenSecretDialogProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PersonalTokensCopy>
  }

  const props = withDefaults(defineProps<TokenSecretDialogProps>(), {
    labels: () => ({})
  })

  const secretModel = defineModel<PersonalTokensSecret | null>('secret', { required: true })

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const open = computed({
    get: () => secretModel.value !== null,
    set: (next: boolean) => {
      if (!next) secretModel.value = null
    }
  })
  const revealed = computed(() => secretModel.value ?? { name: '', secret: '' })
</script>

<template>
  <SecretOnce
    v-model:open="open"
    :title="copy.secretTitle"
    :description="copy.secretReady(revealed.name)"
    :label="copy.secretField"
    field-id="token-secret"
    :value="revealed.secret"
    :warning="copy.secretWarning"
    :copy-label="copy.copyToken"
    :copied-label="copy.tokenCopied"
    :acknowledge-label="copy.iCopiedToken"
    :labels="labels"
  />
</template>
