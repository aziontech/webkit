<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import { computed } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import type { BillingPaymentInformation } from './account-billing.vue'

  export interface BillingPaymentDetailsProps {
    /** Where invoices go; left out while loading or after an error. */
    paymentInformation?: BillingPaymentInformation
    /** A request is in flight. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingPaymentDetailsProps>(), {
    paymentInformation: undefined,
    labels: () => ({})
  })

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))
  const emit = defineEmits<{
    'update-payment-information': [event: MouseEvent]
  }>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      :title="copy.paymentInformation"
      :description="copy.paymentInformationDescription"
      size="small"
    >
      <template #actions>
        <Button
          :label="copy.update"
          variant="outline"
          size="medium"
          :disabled="loading"
          @click="(event: MouseEvent) => emit('update-payment-information', event)"
        />
      </template>
    </Subheader>
    <Card>
      <template #default>
        <KeyValueList
          :columns="4"
          :loading="loading"
          :aria-label="copy.paymentInformation"
        >
          <KeyValueList.Item :label="copy.billingEmail">
            <span
              v-if="paymentInformation?.email"
              dir="ltr"
              >{{ paymentInformation.email }}</span
            >
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.autoRenewal">
            <StatusIndicator
              v-if="paymentInformation"
              :severity="paymentInformation.autoRenewal ? 'success' : 'neutral'"
              :label="paymentInformation.autoRenewal ? copy.on : copy.off"
            />
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.billingAddress">
            <template v-if="paymentInformation?.address">{{ paymentInformation.address }}</template>
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.taxId">
            <template v-if="paymentInformation?.taxId">{{ paymentInformation.taxId }}</template>
          </KeyValueList.Item>
        </KeyValueList>
      </template>
    </Card>
  </div>
</template>
