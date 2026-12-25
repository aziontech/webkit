<script setup>
  import ConsoleTraceScene from '@aziontech/ui/assets/console-trace-scene'
  import HeroSection from '@aziontech/ui/hero-section'
</script>

<template>
  <HeroSection
    variant="center-band"
    title="Follow every request from edge to origin"
    description="Trace one invocation across functions, cache and origin."
  >
    <template #bottom>
      <ConsoleTraceScene :width="760" />
    </template>
  </HeroSection>
</template>
