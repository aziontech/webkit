<script setup>
  import PaymentCardForm from '@aziontech/ui/payment-card-form'
  import { ref } from 'vue'

  const card = ref({
    number: '4242424242424242',
    expiry: '12/34',
    code: '123',
    holder: 'Jane Doe',
    country: 'US'
  })
</script>

<template>
  <PaymentCardForm
    v-model="card"
    disabled
    class="w-full max-w-[512px]"
  />
</template>
