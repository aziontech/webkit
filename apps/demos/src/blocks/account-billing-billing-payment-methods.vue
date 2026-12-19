<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import Subheader from '@aziontech/ui/subheader'
  import { type TableColumn } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import { methodLabel } from './account-billing.billing-format'
  import type { BillingPaymentMethod } from './account-billing.vue'

  export interface BillingPaymentMethodsProps {
    /** The cards on file. */
    methods: BillingPaymentMethod[]
    /** A request is in flight. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingPaymentMethodsProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    action: [event: Event, value: DropdownMenuItemValue, method: BillingPaymentMethod]
    'row-remove': [event: KeyboardEvent, method: BillingPaymentMethod]
    'add-payment-method': [event: MouseEvent]
  }>()

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const methodColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'holder',
      header: copy.value.cardHolder,
      sortable: true,
      principal: true,
      hideable: false,
      grow: 2
    },
    { accessorKey: 'last4', header: copy.value.card, grow: 2, minWidth: 200 },
    { accessorKey: 'expires', header: copy.value.expirationDate, minWidth: 140 },
    { id: 'actions', type: 'action', hideable: false }
  ])
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      :title="copy.tabPaymentMethods"
      :description="copy.paymentMethodsDescription"
      size="small"
    >
      <template #actions>
        <Button
          :label="copy.addPaymentMethod"
          icon="az az-plus"
          variant="outline"
          size="medium"
          :disabled="loading"
          @click="(event: MouseEvent) => emit('add-payment-method', event)"
        />
      </template>
    </Subheader>
    <Card :padded="false">
      <template #default>
        <DataTable
          :data="methods"
          :columns="methodColumns"
          row-key="id"
          :loading="loading"
          sortable
          :bordered="false"
          :aria-label="copy.tabPaymentMethods"
          @row-remove="(event, method) => emit('row-remove', event, method)"
        >
          <template #cell-holder="{ row, value }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate">{{ value }}</span>
              <Tag
                v-if="row.default"
                :label="copy.default"
                severity="success"
                size="small"
                class="shrink-0"
              />
            </span>
          </template>
          <template #cell-last4="{ row }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <PaymentBrand
                :brand="row.brand"
                size="small"
              />
              <span
                class="truncate tabular-nums"
                dir="ltr"
                >•••• {{ row.last4 }}</span
              >
            </span>
          </template>
          <template #cell-expires="{ value }">
            <span
              class="tabular-nums"
              dir="ltr"
              >{{ value }}</span
            >
          </template>
          <template #header-actions>
            <span class="sr-only">{{ copy.actions }}</span>
          </template>
          <template #cell-actions="{ row }">
            <TableCellActions
              :name="methodLabel(row)"
              @select="(event, value) => emit('action', event, value, row)"
            >
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="default"
                  :label="copy.setAsDefault"
                  :disabled="row.default"
                />
              </DropdownMenu.Group>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="remove"
                  :label="copy.remove"
                  severity="danger"
                  :disabled="row.default"
                />
              </DropdownMenu.Group>
            </TableCellActions>
          </template>
        </DataTable>
      </template>
    </Card>
  </div>
</template>
