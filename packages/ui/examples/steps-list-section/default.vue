<script setup>
  import StepsListSection from '@aziontech/ui/steps-list-section'
</script>

<template>
  <StepsListSection
    eyebrow="Onboarding"
    title="From sign-up to production"
    description="Four stages take a new account from the first deploy to live traffic."
    aria-label="Onboarding stages"
    :steps="[
      { title: 'Create the account', description: 'Sign up and create the Acme Inc. workspace.' },
      {
        title: 'Deploy an application',
        description: 'Start from a template and deploy acme-store to a preview domain.'
      },
      {
        title: 'Protect it',
        description: 'Turn on Firewall rules and Network Shield for the application.'
      },
      {
        title: 'Point the domain',
        description: 'Move www.example.com to the workload and watch the traffic arrive.'
      }
    ]"
  />
</template>
