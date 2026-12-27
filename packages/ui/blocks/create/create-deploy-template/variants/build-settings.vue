<script setup lang="ts">
  import DeployForm from '../parts/deploy-form.vue'
  import {
    sampleAccount,
    sampleScopes,
    sampleSettings,
    sampleTemplate,
    sampleVariables
  } from '../sample'
</script>

<template>
  <DeployForm
    :template="sampleTemplate"
    :account="sampleAccount"
    :scopes="sampleScopes"
    default-repo-name="nuxt-ecommerce"
    :settings="sampleSettings"
    :variables="sampleVariables"
    show-preset
    detected-preset="nuxt"
    default-submitted
    default-build-open
  />
</template>
