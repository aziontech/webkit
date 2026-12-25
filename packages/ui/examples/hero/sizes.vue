<script setup>
  import Hero from '@aziontech/ui/hero'
</script>

<template>
  <div>
    <Hero max-width="site">
      <Hero.Title
        align="center"
        eyebrow="medium"
        eyebrow-prefix="//"
        title="The default rhythm"
      />
    </Hero>
    <Hero
      max-width="site"
      size="large"
    >
      <Hero.Title
        align="center"
        eyebrow="large"
        eyebrow-prefix="//"
        title="The opening a page leads with"
      />
    </Hero>
  </div>
</template>
