<script setup lang="ts">
  import { onScopeDispose, type Ref, ref } from 'vue'

  import AccountPersonalTokens, { type PersonalTokensToken } from '../account-personal-tokens.vue'
  import { sampleNow, sampleTokens } from '../sample'

  const tokens = ref<PersonalTokensToken[]>(sampleTokens)
  const revoking = ref(false)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const answer = (busy: Ref<boolean>, done: () => void) => {
    busy.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      done()
      busy.value = false
    }, 700)
  }

  const onRevoke = (_event: Event, revoked: PersonalTokensToken) =>
    answer(revoking, () => {
      tokens.value = tokens.value.map((token) =>
        token.id === revoked.id ? { ...token, revoked: true } : token
      )
    })

  const onDelete = (_event: Event, removed: PersonalTokensToken) =>
    answer(deleting, () => {
      tokens.value = tokens.value.filter((token) => token.id !== removed.id)
    })

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <AccountPersonalTokens
    :tokens="tokens"
    :now="sampleNow"
    :revoking="revoking"
    :deleting="deleting"
    @revoke="onRevoke"
    @delete="onDelete"
  />
</template>
