<script setup>
  import Backdrop from '@aziontech/ui/backdrop'
  import Hero from '@aziontech/ui/hero-root'
  import HeroTitle from '@aziontech/ui/hero-title'
</script>

<template>
  <Hero
    variant="band"
    size="large"
    max-width="site"
  >
    <template #background>
      <Backdrop variant="globe" />
    </template>
    <HeroTitle
      eyebrow="Network"
      eyebrow-prefix="//"
      title="One platform, every region"
      description="Deploy once and run in every location on the network."
      size="large"
    />
  </Hero>
</template>
