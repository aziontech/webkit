<script setup lang="ts">
  import AccountOnboardingForm from '../account-onboarding-form.vue'
  import { sampleAccount, samplePlans } from '../sample'
</script>

<template>
  <AccountOnboardingForm
    :account="sampleAccount"
    :plans="samplePlans"
    :step="2"
    :default-values="{
      fullName: 'Jane Doe',
      organizationName: 'Acme Inc.',
      plan: 'free',
      usage: 'work',
      role: 'software_developer'
    }"
    error="The organization wasn't created. Check your connection, then retry. Your answers are kept."
  />
</template>
