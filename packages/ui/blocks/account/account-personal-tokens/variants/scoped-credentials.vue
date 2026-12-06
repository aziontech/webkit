<script setup lang="ts">
  import AccountPersonalTokens from '../account-personal-tokens.vue'
  import { sampleStorageScopeFields } from '../sample'
</script>

<template>
  <AccountPersonalTokens
    :scope-fields="sampleStorageScopeFields"
    :revocable="false"
  />
</template>
