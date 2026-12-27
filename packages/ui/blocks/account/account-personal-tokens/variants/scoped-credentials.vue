<script setup lang="ts">
  import AccountPersonalTokens from '../account-personal-tokens.vue'
  import { sampleNow, sampleStorageScopeFields, sampleTokens } from '../sample'
</script>

<template>
  <AccountPersonalTokens
    :tokens="sampleTokens"
    :now="sampleNow"
    :scope-fields="sampleStorageScopeFields"
    :revocable="false"
  />
</template>
