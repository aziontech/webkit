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
      <Backdrop variant="network" />
    </template>
    <HeroTitle
      eyebrow="Network"
      eyebrow-prefix="//"
      title="Hundreds of locations, all lit"
      description="Every data center answers requests for your application."
      size="large"
    />
  </Hero>
</template>
