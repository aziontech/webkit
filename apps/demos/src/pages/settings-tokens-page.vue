<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleNow, sampleTokens } from '../blocks/account-personal-tokens.sample'
  import AccountPersonalTokens, {
    type PersonalTokensCreateValues,
    type PersonalTokensSecret,
    type PersonalTokensToken
  } from '../blocks/account-personal-tokens.vue'
  import { account } from '../lib/store'

  const tokens = ref<PersonalTokensToken[]>(sampleTokens.map((token) => ({ ...token })))
  const creating = ref(false)
  const secret = ref<PersonalTokensSecret | null>(null)

  const update = (id: string, change: Partial<PersonalTokensToken>) => {
    tokens.value = tokens.value.map((token) => (token.id === id ? { ...token, ...change } : token))
  }

  const onCreate = (_event: Event, values: PersonalTokensCreateValues) => {
    creating.value = true
    setTimeout(() => {
      const id = `tok-${Date.now().toString(36)}`
      tokens.value = [
        {
          id,
          name: values.name,
          description: values.description,
          createdAt: sampleNow,
          createdBy: account.email,
          expiresAt: values.expiresAt,
          lastUsedAt: null,
          revoked: false
        },
        ...tokens.value
      ]
      creating.value = false
      secret.value = { name: values.name, secret: `azion_pat_${id.slice(4)}7Hq2Lm9Xc4Vb8Nz1` }
    }, 700)
  }

  const onRevoke = (_event: MouseEvent, token: PersonalTokensToken) => {
    update(token.id, { revoked: true })
  }

  const onDelete = (_event: MouseEvent, token: PersonalTokensToken) => {
    tokens.value = tokens.value.filter((item) => item.id !== token.id)
  }
</script>

<template>
  <AccountPersonalTokens
    v-model:secret="secret"
    :tokens="tokens"
    :now="sampleNow"
    :creating="creating"
    @create="onCreate"
    @revoke="onRevoke"
    @delete="onDelete"
  />
</template>
