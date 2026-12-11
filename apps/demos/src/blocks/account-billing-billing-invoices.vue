<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import CurrencyAmount from '@aziontech/ui/currency-amount'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Subheader from '@aziontech/ui/subheader'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import Tooltip from '@aziontech/ui/tooltip'
  import {
    type FilteringProperty,
    type PropertyFilterQuery,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import { cycleLabel, formatAmount, statusLabel, statusSeverity } from './account-billing.billing-format'
  import type { BillingInvoice } from './account-billing.vue'

  export interface BillingInvoicesProps {
    /** The invoices; filtered, sorted and paged in the browser. */
    invoices: BillingInvoice[]
    /** The filter the invoices open with. */
    defaultQuery: PropertyFilterQuery
    /** A request is in flight. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingInvoicesProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
  }>()

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const { formatDate: formatLocaleDate, formatNumber } = useLocale()
  const formatDate = (value: Date): string =>
    formatLocaleDate(value, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

  const invoiceRows = ref<BillingInvoice[]>([])
  watch(
    () => props.invoices,
    (next) => {
      invoiceRows.value = [...next]
    },
    { immediate: true }
  )

  const planOptions = computed(() =>
    [...new Set(invoiceRows.value.map((invoice) => invoice.plan))].map((plan) => ({
      value: plan,
      label: plan
    }))
  )

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'id', label: copy.value.invoiceId },
    { key: 'plan', label: copy.value.plan, options: planOptions.value },
    {
      key: 'cycle',
      label: copy.value.cycle,
      options: (['monthly', 'yearly'] as const).map((cycle) => ({
        value: cycle,
        label: cycleLabel(copy.value, cycle)
      }))
    },
    {
      key: 'status',
      label: copy.value.status,
      options: (['paid', 'refunded', 'overdue'] as const).map((status) => ({
        value: status,
        label: statusLabel(copy.value, status)
      }))
    }
  ])

  const actionColumn: TableColumn = { id: 'actions', type: 'action', hideable: false }

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'id',
      header: copy.value.invoiceId,
      sortable: true,
      principal: true,
      hideable: false,
      minWidth: 140
    },
    { accessorKey: 'amount', header: copy.value.amount, sortable: true, minWidth: 110 },
    { accessorKey: 'status', header: copy.value.status, sortable: true, minWidth: 110 },
    { accessorKey: 'plan', header: copy.value.plan, sortable: true, minWidth: 96 },
    { accessorKey: 'cycle', header: copy.value.cycle, minWidth: 100 },
    { accessorKey: 'seats', header: copy.value.seats, sortable: true, minWidth: 80 },
    { accessorKey: 'billedAt', header: copy.value.billingDate, sortable: true, minWidth: 130 },
    {
      accessorKey: 'paymentMethod',
      header: copy.value.paymentMethod,
      grow: 2,
      minWidth: 200
    },
    {
      accessorKey: 'number',
      header: copy.value.numberShort,
      label: copy.value.number,
      sortable: true,
      minWidth: 72
    },
    actionColumn
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters
  } = useCollection({
    items: invoiceRows,
    columns,
    filtering: { fields: ['id', 'plan', 'cycle', 'status'] },
    propertyFiltering: { properties, defaultQuery: props.defaultQuery },
    sorting: { defaultState: [{ id: 'billedAt', desc: true }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'billing-invoices' }
  })

  const invoicesTableEl = ref<TableExposed<BillingInvoice> | null>(null)
  const exportCsv = () => invoicesTableEl.value?.exportCsv({ filename: 'invoices.csv' })
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      :title="copy.invoicesTitle"
      :description="copy.invoicesDescription"
      size="small"
    />
    <header class="flex flex-wrap items-start gap-(--layout-group-gap)">
      <div class="flex min-w-0 grow basis-(--container-2xs)">
        <PropertyFilter
          v-bind="propertyFilterProps"
          :show-clear="loading || propertyFilterProps.totalCount > 0"
          :placeholder="copy.filterPlaceholder"
          :aria-label="copy.filterAriaLabel"
        />
      </div>
      <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
        <Tooltip
          :content="copy.refresh"
          class="shrink-0"
        >
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :loading="loading"
            :aria-label="copy.refreshInvoices"
            @click="emit('refresh', $event)"
          />
        </Tooltip>
        <Tooltip
          :content="copy.downloadCsv"
          class="shrink-0"
        >
          <IconButton
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!matchingItems.length"
            :aria-label="copy.downloadCsv"
            @click="exportCsv"
          />
        </Tooltip>
        <CollectionPreferences
          v-bind="preferencesProps"
          :title="copy.tablePreferences"
        />
      </div>
    </header>

    <Card
      v-if="!loading && status === 'empty'"
      key="invoices-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          :heading-level="3"
          size="medium"
          icon="az az-file"
          :title="copy.invoicesEmptyTitle"
          :description="copy.invoicesEmptyDescription"
        >
          <template #actions>
            <Button
              :label="copy.howBillingWorks"
              :aria-label="copy.howBillingWorksAriaLabel"
              variant="outline"
              size="small"
              icon="az az-external-link"
              href="https://example.com/docs/billing"
              target="_blank"
            />
          </template>
        </EmptyState>
      </template>
    </Card>

    <Card
      v-else
      key="invoices-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          ref="invoicesTableEl"
          v-bind="tableProps"
          :loading="loading"
          sortable
          :bordered="false"
          :aria-label="copy.invoicesTableAriaLabel"
        >
          <template #cell-number="{ value }">
            <span class="tabular-nums text-(--text-muted)">{{ value }}</span>
          </template>
          <template #cell-id="{ row, value }">
            <div class="flex min-w-0 flex-col">
              <span
                class="truncate tabular-nums"
                dir="ltr"
                >{{ value }}</span
              >
              <div
                v-if="row.status !== 'paid'"
                aria-hidden="true"
                data-slot="narrow-summary"
                class="mt-(--spacing-2xs) sm:hidden"
              >
                <TableCellStatus
                  :label="statusLabel(copy, row.status)"
                  :severity="statusSeverity(row.status)"
                />
              </div>
            </div>
          </template>
          <template #cell-cycle="{ value }">
            {{ cycleLabel(copy, value) }}
          </template>
          <template #cell-seats="{ value }">
            <span class="tabular-nums">{{ value }}</span>
          </template>
          <template #cell-billedAt="{ value }">
            <span class="tabular-nums">{{ formatDate(value) }}</span>
          </template>
          <template #cell-amount="{ value }">
            <CurrencyAmount
              :value="formatAmount(formatNumber, value)"
              size="small"
            />
          </template>
          <template #cell-paymentMethod="{ row, value }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <PaymentBrand
                :brand="row.brand"
                size="small"
                decorative
              />
              <span class="truncate">{{ value }}</span>
            </span>
          </template>
          <template #cell-status="{ value }">
            <TableCellStatus
              :label="statusLabel(copy, value)"
              :severity="statusSeverity(value)"
            />
          </template>
          <template #header-actions>
            <span class="sr-only">{{ copy.actions }}</span>
          </template>
          <template #cell-actions="{ row }">
            <Tooltip
              v-if="row.pdfHref"
              :content="copy.downloadInvoice"
            >
              <IconButton
                icon="az az-file-pdf"
                variant="outline"
                size="small"
                :href="row.pdfHref"
                download
                :aria-label="copy.downloadInvoiceAriaLabel(row.id)"
              />
            </Tooltip>
          </template>
          <template #empty>
            <EmptyState
              :heading-level="3"
              size="small"
              icon="az az-search"
              :title="copy.noMatchTitle"
              :description="copy.noMatchDescription"
            >
              <template #actions>
                <Button
                  :label="copy.clearFilters"
                  variant="outline"
                  size="small"
                  @click="clearFilters"
                />
              </template>
            </EmptyState>
          </template>
          <template
            v-if="matchingItems.length > 0"
            #pagination
          >
            <DataTablePagination
              v-bind="paginationProps"
              manual
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </div>
</template>
