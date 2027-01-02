<script setup>
  import HeroSection from '@aziontech/ui/hero-section'
</script>

<template>
  <HeroSection
    variant="center"
    title-highlight="Build and run applications"
    title="globally, with no ops"
    description="Run code, AI, data, and security on 100+ data centers worldwide."
    :primary-action="{ label: 'Start for free', href: '/signup' }"
    :secondary-action="{ label: 'Talk to sales', href: '/contact', trailing: true }"
    marquee-label="Trusted by teams running critical workloads"
    :marquee-marks="['global-fashion-group', 'herospark', 'itau', 'nzn', 'netshoes']"
  />
</template>
