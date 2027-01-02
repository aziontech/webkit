<script setup>
  import netshoesExtendedColor from '@aziontech/ui/assets/netshoes-extended-color.svg'
  import netshoesExtendedReversed from '@aziontech/ui/assets/netshoes-extended-reversed.svg'
  import ThirdPartyLogo from '@aziontech/ui/third-party-logo'
</script>

<template>
  <div class="inline-flex rounded-(--shape-card) bg-(--primary) p-(--spacing-md)">
    <ThirdPartyLogo
      name="Netshoes"
      :src="netshoesExtendedReversed"
      :src-light="netshoesExtendedColor"
      variant="knockout"
      class="max-w-32"
    />
  </div>
</template>
