<script setup>
  import CapabilityGridSection from '@aziontech/ui/capability-grid-section'
  import Container from '@aziontech/ui/container'

  const items = [
    {
      icon: 'az az-globe',
      title: 'Global network',
      description: 'Traffic lands on the nearest location.',
      points: ['Anycast routing', 'Automatic failover']
    },
    {
      icon: 'az az-lock',
      title: 'Certificates',
      description: 'TLS for every domain, renewed for you.',
      points: ['Managed certificates', 'Bring your own']
    },
    {
      icon: 'az az-chart-line',
      title: 'Observability',
      description: 'Metrics and logs in seconds.',
      points: ['Real-time metrics', 'Log streaming']
    },
    {
      icon: 'az az-sitemap',
      title: 'Load balancing',
      description: 'Spread requests across origins.',
      points: ['Health checks', 'Weighted pools']
    }
  ]
</script>

<template>
  <Container max-width="site">
    <CapabilityGridSection
      title="Built for production"
      :items="items"
      :columns="4"
    />
  </Container>
</template>
