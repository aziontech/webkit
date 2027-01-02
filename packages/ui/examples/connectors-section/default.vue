<script setup>
  import awsExtendedColor from '@aziontech/ui/assets/aws-extended-color.svg'
  import awsExtendedReversed from '@aziontech/ui/assets/aws-extended-reversed.svg'
  import azureSymbolColor from '@aziontech/ui/assets/azure-symbol-color.svg'
  import gcpSymbolColor from '@aziontech/ui/assets/gcp-symbol-color.svg'
  import ConnectorsSection from '@aziontech/ui/connectors-section'

  const marks = [
    { name: 'Microsoft Azure', logo: azureSymbolColor },
    { name: 'Amazon Web Services', logo: awsExtendedReversed, logoLight: awsExtendedColor },
    { name: 'Google Cloud', logo: gcpSymbolColor }
  ]

  const primaryAction = {
    label: 'Become a partner',
    href: 'https://example.com/partners',
    trailing: true
  }
</script>

<template>
  <ConnectorsSection
    eyebrow="Azion on cloud marketplaces"
    title="Azion where your customers already buy cloud"
    description="Your customers can buy the Azion Platform through the cloud marketplace they already use."
    :marks="marks"
    :primary-action="primaryAction"
  />
</template>
