<script setup lang="ts">
  import DeployForm from '../parts/deploy-form.vue'
  import { sampleAccount, sampleImportedRepository, sampleScopes } from '../sample'
</script>

<template>
  <DeployForm
    crumb="Import from Git"
    :template="sampleImportedRepository"
    :account="sampleAccount"
    :scopes="sampleScopes"
    default-scope="acme"
    default-repo-name="acme-web"
    show-preset
    detected-preset="vite"
  />
</template>
