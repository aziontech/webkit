<script setup>
  import agibankExtendedColor from '@aziontech/ui/assets/agibank-extended-color.svg'
  import LogoWallSection from '@aziontech/ui/logo-wall-section'
</script>

<template>
  <LogoWallSection
    variant="quote"
    :quote="{
      text: 'We stopped planning capacity for campaigns. Traffic peaks just work now.',
      name: 'Jane Doe',
      jobTitle: 'Head of Platform, Agibank',
      logo: agibankExtendedColor,
      logoAlt: 'Agibank'
    }"
    :primary-action="{ label: 'Read the story', href: '/customers/agibank', trailing: true }"
  />
</template>
