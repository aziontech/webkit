<script setup>
  import netshoesExtendedColor from '@aziontech/ui/assets/netshoes-extended-color.svg'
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
      logo: netshoesExtendedColor,
      logoAlt: 'Netshoes'
    }"
  />
</template>
