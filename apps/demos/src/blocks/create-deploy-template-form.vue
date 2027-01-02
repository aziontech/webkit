<script setup lang="ts">
  import {
    sampleAccount,
    sampleScopes,
    sampleSettings,
    sampleTemplate,
    sampleVariables
  } from './create-deploy-template.sample'
  import DeployForm from './create-deploy-template-deploy-form.vue'
</script>

<template>
  <DeployForm
    :template="sampleTemplate"
    :account="sampleAccount"
    :scopes="sampleScopes"
    default-repo-name="nuxt-ecommerce"
    :settings="sampleSettings"
    :variables="sampleVariables"
  />
</template>
