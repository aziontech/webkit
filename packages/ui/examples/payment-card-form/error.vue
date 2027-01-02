<script setup>
  import PaymentCardForm from '@aziontech/ui/payment-card-form'
  import { ref } from 'vue'

  const card = ref({
    number: '4000000000000002',
    expiry: '',
    code: '12',
    holder: 'Jane Doe',
    country: ''
  })
  const errors = {
    number: 'Your card was declined. Use another card.',
    expiry: 'This field is required.',
    code: 'Enter the 3-digit security code.'
  }
</script>

<template>
  <PaymentCardForm
    v-model="card"
    :errors="errors"
    class="w-full max-w-[512px]"
  />
</template>
