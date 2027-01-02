<script setup>
  import Container from '@aziontech/ui/container'
  import Spacer from '@aziontech/ui/spacer'
  import StatsSection from '@aziontech/ui/stats-section'

  const items = [
    {
      value: '12',
      label: 'Software vendors already publishing'
    },
    {
      value: '4',
      label: 'Ways to charge, from free to BYOL'
    },
    {
      prefix: '+',
      value: '100',
      label: 'Data centers every listing runs on'
    }
  ]

  const primaryAction = {
    label: 'Explore the Marketplace',
    href: 'https://console.azion.com/marketplace',
    trailing: true,
    target: '_blank'
  }
</script>

<template>
  <Container max-width="site">
    <Spacer hatch />

    <StatsSection
      title="A catalog that grows with every publisher"
      description="Every listing runs on the same distributed network as the applications it serves, and reaches customers inside Azion Console."
      title-align="split"
      size="large"
      :items="items"
      :primary-action="primaryAction"
    />

    <Spacer hatch />
  </Container>
</template>
