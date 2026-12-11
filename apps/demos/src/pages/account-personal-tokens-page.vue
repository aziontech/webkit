<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { sampleNow, sampleTokens } from '../blocks/account-personal-tokens.sample'
  import AccountPersonalTokens, {
    type PersonalTokensCreateValues,
    type PersonalTokensSecret,
    type PersonalTokensToken
  } from '../blocks/account-personal-tokens.vue'
  import { account } from '../lib/navigation'

  const tokens = ref<PersonalTokensToken[]>([...sampleTokens])
  const secret = ref<PersonalTokensSecret | null>(null)
  const loading = ref(false)
  const creating = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const secretValue = () => `azpat_${crypto.randomUUID().replaceAll('-', '')}`

  const onCreate = (_event: Event, values: PersonalTokensCreateValues) => {
    creating.value = true
    setTimeout(() => {
      tokens.value = [
        {
          id: `tok-${tokens.value.length + 1}`,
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
      secret.value = { name: values.name, secret: secretValue() }
      toast.success(`${values.name} created.`, { closable: true })
    }, 700)
  }

  const onRevoke = (_event: MouseEvent, token: PersonalTokensToken) => {
    tokens.value = tokens.value.map((item) =>
      item.id === token.id ? { ...item, revoked: true } : item
    )
    toast.success(`${token.name} revoked.`, { closable: true })
  }

  const onDelete = (_event: MouseEvent, token: PersonalTokensToken) => {
    tokens.value = tokens.value.filter((item) => item.id !== token.id)
    toast.success(`${token.name} deleted.`, { closable: true })
  }
</script>

<template>
  <AccountPersonalTokens
    v-model:secret="secret"
    :tokens="tokens"
    :now="sampleNow"
    :loading="loading"
    :creating="creating"
    @refresh="refresh"
    @retry="refresh"
    @create="onCreate"
    @revoke="onRevoke"
    @delete="onDelete"
  />
</template>
