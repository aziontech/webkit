<script setup>
  import awsExtendedColor from '@aziontech/ui/assets/aws-extended-color.svg'
  import awsExtendedReversed from '@aziontech/ui/assets/aws-extended-reversed.svg'
  import azureSymbolColor from '@aziontech/ui/assets/azure-symbol-color.svg'
  import gcpSymbolColor from '@aziontech/ui/assets/gcp-symbol-color.svg'
  import magaluExtendedColor from '@aziontech/ui/assets/magalu-extended-color.svg'
  import ConnectorsSection from '@aziontech/ui/connectors-section'
  import Container from '@aziontech/ui/container'
  import Spacer from '@aziontech/ui/spacer'

  const marks = [
    { name: 'Microsoft Azure', logo: azureSymbolColor },
    { name: 'Amazon Web Services', logo: awsExtendedReversed, logoLight: awsExtendedColor },
    { name: 'Google Cloud', logo: gcpSymbolColor },
    { name: 'Magalu Cloud', logo: magaluExtendedColor }
  ]

  const description =
    'Your customers can buy the Azion Platform through Microsoft Marketplace with the Azure budget they already approved, ' +
    'and run it in front of applications hosted on any cloud to cut latency and block attacks.'

  const primaryAction = {
    label: 'Become a partner',
    href: '#apply',
    trailing: true
  }
</script>

<template>
  <Container max-width="site">
    <Spacer hatch />

    <ConnectorsSection
      anchor="cloud-marketplaces"
      eyebrow="Azion on cloud marketplaces"
      title="Azion where your customers already buy cloud"
      :description="description"
      :marks="marks"
      :primary-action="primaryAction"
    />

    <Spacer hatch />
  </Container>
</template>
