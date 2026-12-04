<script setup>
  import HeroSection from '@aziontech/ui/hero-section'

  const primaryAction = {
    label: 'Talk to sales',
    href: 'https://www.azion.com/en/contact/',
    trailing: true
  }

  const marqueeMarks = [
    'agibank',
    'radware',
    'america-movil',
    'gpa',
    'fourbank',
    'global-fashion-group',
    'herospark',
    'itau',
    'magalu'
  ]

  const DESCRIPTION =
    'Azion delivers one platform, distributed by default: one configuration, one bill, security included.'
</script>

<template>
  <HeroSection
    variant="copy-beside-art"
    eyebrow="AWS Alternative Comparison"
    title="Stop being the integrator"
    :description="DESCRIPTION"
    :primary-action="primaryAction"
    illustration="global-network"
    illustration-aria-label="Stop being the integrator"
    marquee-label="Trusted by teams running critical workloads"
    :marquee-marks="marqueeMarks"
  />
</template>
