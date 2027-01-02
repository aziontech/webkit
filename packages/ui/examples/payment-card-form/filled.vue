<script setup>
  import PaymentCardForm from '@aziontech/ui/payment-card-form'
  import { ref } from 'vue'

  const card = ref({
    number: '5555555555554444',
    expiry: '08/31',
    code: '123',
    holder: 'Jane Doe',
    country: 'US'
  })
</script>

<template>
  <PaymentCardForm
    v-model="card"
    class="w-full max-w-[512px]"
  />
</template>
