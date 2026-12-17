<script setup>
  import netshoesExtendedColor from '@aziontech/ui/assets/netshoes-extended-color.svg'
  import netshoesExtendedReversed from '@aziontech/ui/assets/netshoes-extended-reversed.svg'
  import ThirdPartyLogo from '@aziontech/ui/third-party-logo'
</script>

<template>
  <ThirdPartyLogo
    name="Netshoes"
    :src="netshoesExtendedReversed"
    :src-light="netshoesExtendedColor"
    variant="monochrome"
    class="max-w-32"
  />
</template>
