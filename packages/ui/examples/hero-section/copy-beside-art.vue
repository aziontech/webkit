<script setup>
  import HeroSection from '@aziontech/ui/hero-section'
</script>

<template>
  <HeroSection
    variant="copy-beside-art"
    eyebrow="AWS Alternative Comparison"
    title="Stop being the integrator"
    description="Azion delivers one platform, distributed by default."
    :primary-action="{ label: 'Talk to sales', href: '/contact', trailing: true }"
    illustration="global-network"
    illustration-aria-label="A global network of Azion data centers"
    marquee-label="Trusted by teams running critical workloads"
    :marquee-marks="['agibank', 'radware', 'america-movil', 'gpa', 'fourbank']"
  />
</template>
