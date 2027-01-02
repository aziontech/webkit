<script setup lang="ts">
  import HeroSection from '@aziontech/ui/hero-section'
</script>

<template>
  <HeroSection
    size="large"
    title="Ship your store everywhere at once"
    description="Acme runs your storefront close to every shopper."
    :primary-action="{ label: 'Start for free', href: 'https://example.com/signup' }"
  />
</template>
