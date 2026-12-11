<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import AccountPaymentMethodCard, {
    type PaymentMethodCardValues
  } from '../blocks/account-payment-method-card.vue'

  const router = useRouter()
  const editing = ref(true)
  const saving = ref(false)

  watch(editing, (isEditing) => {
    if (!isEditing) router.push('/app/account/billing')
  })

  const onSubmit = (_event: Event, values: PaymentMethodCardValues) => {
    saving.value = true
    setTimeout(() => {
      saving.value = false
      toast.success(`Card ending in ${values.number.slice(-4)} saved.`, { closable: true })
      editing.value = false
    }, 900)
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Payment method"
        description="The card your invoices are charged to."
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <AccountPaymentMethodCard
          v-model:editing="editing"
          :loading="saving"
          @submit="onSubmit"
        />
      </section>
    </div>
  </div>
</template>
