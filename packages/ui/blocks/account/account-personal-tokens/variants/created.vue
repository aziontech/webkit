<script setup lang="ts">
  import AccountPersonalTokens, { type PersonalTokensToken } from '../account-personal-tokens.vue'
  import { sampleNow, sampleTokens } from '../sample'

  const tokens: PersonalTokensToken[] = [
    {
      id: 'tok-9e2f',
      name: 'Release workflow',
      description: 'Tags and publishes a release',
      createdAt: sampleNow,
      createdBy: 'grace.hall@example.com',
      expiresAt: new Date(sampleNow.getTime() + 90 * 86_400_000),
      lastUsedAt: null,
      revoked: false
    },
    ...sampleTokens
  ]
</script>

<template>
  <AccountPersonalTokens
    :tokens="tokens"
    :now="sampleNow"
    :secret="{
      name: 'Release workflow',
      secret: 'pat_3f9c2a7e5b1d4c8a9e0f6b2d7c4a1e5f9b3d8c2a6e1f4b7d'
    }"
  />
</template>
