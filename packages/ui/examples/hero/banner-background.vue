<script setup>
  import Hero from '@aziontech/ui/hero'
  import Illustration from '@aziontech/ui/illustration'
</script>

<template>
  <Hero
    variant="screen"
    max-width="site"
  >
    <template #background>
      <div class="flex h-full items-center justify-end">
        <div class="w-full ltr:mask-l-from-50% rtl:mask-r-from-50% md:w-3/5">
          <Illustration name="global-network" />
        </div>
      </div>
    </template>

    <Hero.Title
      eyebrow="#background"
      eyebrow-prefix="//"
      title="The network behind the copy"
      description="A scene in the art half of the band, behind the copy."
    />
  </Hero>
</template>
