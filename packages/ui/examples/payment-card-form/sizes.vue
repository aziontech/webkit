<script setup>
  import PaymentCardForm from '@aziontech/ui/payment-card-form'
  import { ref } from 'vue'

  const blank = () => ({ number: '', expiry: '', code: '', holder: '', country: '' })
  const small = ref(blank())
  const medium = ref(blank())
  const large = ref(blank())
</script>

<template>
  <div class="flex w-full max-w-[512px] flex-col gap-(--spacing-2xl)">
    <PaymentCardForm
      v-model="small"
      size="small"
      legend="Card details, small"
      :show-country="false"
    />
    <PaymentCardForm
      v-model="medium"
      size="medium"
      legend="Card details, medium"
      :show-country="false"
    />
    <PaymentCardForm
      v-model="large"
      size="large"
      legend="Card details, large"
      :show-country="false"
    />
  </div>
</template>
