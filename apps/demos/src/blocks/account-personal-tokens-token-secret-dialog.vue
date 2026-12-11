<script setup lang="ts">
  import { computed } from 'vue'

  import type { PersonalTokensSecret } from './account-personal-tokens.vue'
  import SecretOnce from './account-personal-tokens-secret-once.vue'

  const secretModel = defineModel<PersonalTokensSecret | null>('secret', { required: true })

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
    title="Copy your new token"
    :description="`“${revealed.name}” is ready. This is the only time the token is shown.`"
    label="Token"
    field-id="token-secret"
    :value="revealed.secret"
    warning="Copy the token and store it somewhere safe, such as a secret manager. After you close this dialog, it cannot be shown again; create a new one if it is lost."
    acknowledge-label="I copied the token"
  />
</template>
