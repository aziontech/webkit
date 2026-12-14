<script setup>
  import Container from '@aziontech/ui/container'
  import NetworkSection from '@aziontech/ui/network-section'
  import Spacer from '@aziontech/ui/spacer'

  const benefits = [
    {
      icon: 'az az-globe',
      title: 'Global resilience beyond anycast',
      description:
        "Azion's software-defined global router steers traffic around failures and network degradation faster than BGP can reconverge. Always-on DDoS protection across 100+ data centers worldwide."
    },
    {
      icon: 'az az-stopwatch',
      title: 'Low latency everywhere',
      description:
        'Compute, AI, databases, and security run in every data center, close to your users. Median global latency stays under 30 ms, with a built-in CDN and tiered caching for every app.'
    },
    {
      icon: 'az az-move-vertical',
      title: 'Zero-ops autoscaling and failover',
      description:
        'Absorbs any traffic spike with no cold starts, instantly scaling from zero to millions. No capacity planning, no provisioning. Scale-to-zero with no idle costs: you ' +
        'pay only for what you run.'
    }
  ]
</script>

<template>
  <Container max-width="site">
    <Spacer hatch />

    <NetworkSection
      variant="globe"
      eyebrow="Region: Earth."
      title="One network, close to every user"
      description="Compute, AI, data and security run on 100+ data centers worldwide, so every request is answered near the person who made it."
      :benefits="benefits"
    />

    <Spacer hatch />
  </Container>
</template>
