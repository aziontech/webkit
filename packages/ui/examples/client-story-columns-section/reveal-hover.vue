<script setup>
  import agibankExtendedReversed from '@aziontech/ui/assets/agibank-extended-reversed.svg'
  import arezzoExtendedReversed from '@aziontech/ui/assets/arezzo-extended-reversed.svg'
  import b2wExtendedReversed from '@aziontech/ui/assets/b2w-extended-reversed.svg'
  import ClientStoryColumnsSection from '@aziontech/ui/client-story-columns-section'

  const cells = [
    {
      name: 'Agibank',
      logo: agibankExtendedReversed,
      href: '/customers/agibank',
      story: 'Agibank moved its digital bank to a platform that scales with every campaign.'
    },
    {
      name: 'Arezzo',
      logo: arezzoExtendedReversed,
      href: '/customers/arezzo',
      story: 'Arezzo cut image weight by half across its storefronts.'
    },
    {
      name: 'B2W',
      logo: b2wExtendedReversed,
      href: '/customers/b2w',
      story: 'B2W automates the security of its storefronts with Firewall.'
    }
  ]
</script>

<template>
  <ClientStoryColumnsSection
    reveal="hover"
    :cells="cells"
  />
</template>
