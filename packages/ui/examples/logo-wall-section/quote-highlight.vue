<script setup>
  import netshoesExtendedColor from '@aziontech/ui/assets/netshoes-extended-color.svg'
  import netshoesExtendedReversed from '@aziontech/ui/assets/netshoes-extended-reversed.svg'
  import LogoWallSection from '@aziontech/ui/logo-wall-section'
</script>

<template>
  <LogoWallSection
    variant="quote"
    quote-variant="highlight"
    :quote="{
      text: 'Our checkout got faster in every country on the first deploy.',
      name: 'John Smith',
      jobTitle: 'CTO, Netshoes',
      logo: netshoesExtendedReversed,
      logoLight: netshoesExtendedColor,
      logoAlt: 'Netshoes'
    }"
  />
</template>
