<script setup lang="ts">
  import AccountOnboardingForm from '../account-onboarding-form.vue'
  import { sampleAccount, samplePlans } from '../sample'
</script>

<template>
  <AccountOnboardingForm
    :account="sampleAccount"
    :plans="samplePlans"
  />
</template>
