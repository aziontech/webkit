<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import AccountPersonalTokens, { type PersonalTokensToken } from '../account-personal-tokens.vue'
  import { sampleNow, sampleTokens } from '../sample'

  const tokens = ref<PersonalTokensToken[]>(sampleTokens)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, removed: PersonalTokensToken) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      tokens.value = tokens.value.filter((token) => token.id !== removed.id)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <AccountPersonalTokens
    :tokens="tokens"
    :now="sampleNow"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
