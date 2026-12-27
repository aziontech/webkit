<script setup lang="ts">
  import AccountPersonalTokens from '../account-personal-tokens.vue'
  import { sampleNow, sampleTokens } from '../sample'
</script>

<template>
  <AccountPersonalTokens
    :tokens="sampleTokens"
    :now="sampleNow"
    default-text="kubernetes"
  />
</template>
