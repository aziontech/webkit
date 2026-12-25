<script setup>
  import placeholderImage from '@aziontech/ui/assets/placeholder-image.svg'
  import Quote from '@aziontech/ui/quote'
  import ThirdPartyLogo from '@aziontech/ui/third-party-logo'
</script>

<template>
  <Quote
    variant="highlight"
    text="Acme keeps hundreds of storefront applications available through every launch week and holiday sale, with no capacity planning."
    name="Priya Patel"
    job-title="CTO at Acme Inc."
    :photo="placeholderImage"
  >
    <template #mark>
      <ThirdPartyLogo
        name="Acme Inc."
        size="large"
      />
    </template>
  </Quote>
</template>
