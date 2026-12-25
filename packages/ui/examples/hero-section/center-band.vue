<script setup>
  import HeroSection from '@aziontech/ui/hero-section'
</script>

<template>
  <HeroSection
    variant="center-band"
    eyebrow="Pricing"
    title="Pay for what runs, not for what waits"
    description="Start free and grow without changing plans."
    :primary-action="{ label: 'Start for free', href: '/signup' }"
  />
</template>
