<script setup>
  import NetworkSection from '@aziontech/ui/network-section'

  const benefits = [
    {
      icon: 'az az-globe',
      title: 'Global resilience beyond anycast',
      description: 'Traffic is steered around failures faster than BGP can reconverge.'
    },
    {
      icon: 'az az-stopwatch',
      title: 'Low latency everywhere',
      description: 'Compute, AI, databases and security run close to your users.'
    },
    {
      icon: 'az az-move-vertical',
      title: 'Zero-ops autoscaling and failover',
      description: 'Absorbs any traffic spike with no cold starts and no capacity planning.'
    }
  ]
</script>

<template>
  <NetworkSection
    variant="globe"
    eyebrow="Region: Earth."
    title="One network, close to every user"
    description="Compute, AI, data and security run on 100+ data centers worldwide."
    :benefits="benefits"
    :autoplay-interval="6000"
  />
</template>
