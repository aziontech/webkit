<script setup>
  import PaymentBrand from '@aziontech/ui/payment-brand'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
    <PaymentBrand
      brand="mastercard"
      size="small"
    />
    <PaymentBrand
      brand="mastercard"
      size="medium"
    />
  </div>
</template>
