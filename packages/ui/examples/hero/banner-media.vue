<script setup>
  import Hero from '@aziontech/ui/hero'
  import Illustration from '@aziontech/ui/illustration'
</script>

<template>
  <Hero
    variant="screen"
    max-width="site"
  >
    <Hero.Title
      eyebrow="#media"
      eyebrow-prefix="//"
      title="Build on the framework you already use"
      description="A scene beside the copy. From md up the column splits in two; below md the scene stacks under the copy."
    />

    <template #media>
      <Illustration name="build-applications" />
    </template>
  </Hero>
</template>
