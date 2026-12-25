<script setup>
  import ConsoleApplicationScene from '@aziontech/ui/assets/console-application-scene'
  import HeroSection from '@aziontech/ui/hero-section'
</script>

<template>
  <HeroSection
    variant="copy-on-top-art"
    eyebrow="Workloads"
    title="Put your application close to users in seconds"
    description="Create a workload and it is live in every data center."
    :primary-action="{ label: 'Start for free', href: '/signup' }"
  >
    <template #bottom>
      <ConsoleApplicationScene :width="760" />
    </template>
  </HeroSection>
</template>
