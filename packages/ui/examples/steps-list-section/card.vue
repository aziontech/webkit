<script setup>
  import StepsListSection from '@aziontech/ui/steps-list-section'
</script>

<template>
  <StepsListSection
    variant="card"
    title-align="start"
    eyebrow="Marketplace"
    title="How to publish on Azion Marketplace"
    description="Fill out one form and the partner team guides you from the integration to your first customer."
    aria-label="Publishing stages"
    :primary-action="{
      label: 'Become a partner',
      href: 'https://example.com/partners',
      trailing: true
    }"
    :steps="[
      {
        title: 'Apply',
        description: 'Fill out the partner form with your company and your software.'
      },
      { title: 'Integrate', description: 'Build or adapt your template or function for Azion.' },
      {
        title: 'Create your offer',
        description: 'Choose how you charge, from free to usage based.'
      },
      { title: 'Launch and sell', description: 'Your listing goes live in Azion Console.' }
    ]"
  />
</template>
