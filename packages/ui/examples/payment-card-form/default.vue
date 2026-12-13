<script setup>
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PaymentCardForm from '@aziontech/ui/payment-card-form'
  import { ref, useTemplateRef } from 'vue'

  const blank = () => ({ number: '', expiry: '', code: '', holder: '', country: '' })
  const card = ref(blank())
  const cardForm = useTemplateRef('cardForm')

  const onSubmit = () => {
    if (!cardForm.value?.validate()) return
    card.value = blank()
    cardForm.value?.reset()
  }

  const onCancel = () => {
    card.value = blank()
    cardForm.value?.reset()
  }
</script>

<template>
  <form
    novalidate
    class="w-full max-w-[512px]"
    @submit.prevent="onSubmit"
  >
    <Card title="Payment method">
      <PaymentCardForm
        ref="cardForm"
        v-model="card"
      />
      <template #footer>
        <div class="flex w-full justify-end gap-(--spacing-sm)">
          <Button
            type="button"
            label="Cancel"
            variant="outline"
            size="small"
            @click="onCancel"
          />
          <Button
            type="submit"
            label="Update"
            variant="primary"
            size="small"
          />
        </div>
      </template>
    </Card>
  </form>
</template>
