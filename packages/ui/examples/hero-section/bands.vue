<script setup>
  import ConsoleTraceScene from '@aziontech/ui/assets/console-trace-scene'
  import HeroSection from '@aziontech/ui/hero-section'
</script>

<template>
  <div class="flex flex-col">
    <HeroSection
      variant="center-band"
      eyebrow="Pricing"
      title="Pay for what runs, not for what waits"
      description="Start free and grow without changing plans."
      :primary-action="{ label: 'Start for free', href: '/signup' }"
    />
    <HeroSection
      variant="compact-band"
      eyebrow="Changelog"
      title="What shipped this month across the platform, the console and the CLI"
      title-length="long"
      description="New features and fixes, newest first."
    />
    <HeroSection
      variant="center-band"
      title="Follow every request from edge to origin"
      description="Trace one invocation across functions, cache and origin."
    >
      <template #bottom>
        <ConsoleTraceScene :width="760" />
      </template>
    </HeroSection>
  </div>
</template>
