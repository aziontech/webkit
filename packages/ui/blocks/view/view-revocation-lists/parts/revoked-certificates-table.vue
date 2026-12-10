<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { reasonLabel } from '../lib/revocation-status'
  import type { RevokedCertificate } from '../view-revocation-lists.vue'
  import RevocationListControls from './revocation-list-controls.vue'

  export interface RevokedCertificatesTableProps {
    /** The certificates the list revokes. */
    certificates: RevokedCertificate[]
    /** The list's name, used for the download file name. */
    listName: string
    /** The list is loading: skeleton rows, the filter disabled. */
    loading?: boolean
  }

  const props = withDefaults(defineProps<RevokedCertificatesTableProps>(), { loading: false })

  type RevokedRow = RevokedCertificate & { reasonLabel: string }

  const items = computed<RevokedRow[]>(() =>
    props.certificates.map((certificate) => ({
      ...certificate,
      reasonLabel: reasonLabel(certificate.reason)
    }))
  )

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'serialNumber', label: 'Serial number' },
    {
      key: 'reasonLabel',
      label: 'Reason',
      options: [...new Set(items.value.map((row) => row.reasonLabel))].sort().map((value) => ({
        value
      }))
    }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'serialNumber', header: 'Serial number', principal: true, hideable: false },
    { accessorKey: 'revokedAt', header: 'Revoked', sortable: true, minWidth: 120 },
    { accessorKey: 'reasonLabel', header: 'Reason', sortable: true, grow: 2 }
  ]

  const { paginationProps, tableProps, propertyFilterProps, status, matchingItems, clearFilters } =
    useCollection({
      items,
      itemKey: 'serialNumber',
      columns,
      filtering: { fields: ['serialNumber', 'reasonLabel'] },
      propertyFiltering: { properties },
      sorting: { defaultState: [{ id: 'revokedAt', desc: true }] },
      pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
    })

  const tableEl = ref<TableExposed<RevokedRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${props.listName}-revoked.csv` })
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <RevocationListControls
      v-if="loading || certificates.length"
      :property-filter-props="propertyFilterProps"
      label="Filter revoked certificates"
      :refreshable="false"
      :disabled="loading"
      :download-disabled="loading || !matchingItems.length"
      @download="exportCsv"
    />
    <Card
      v-if="!loading && status === 'empty'"
      key="revoked-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          size="medium"
          icon="az az-shield-check"
          title="No revoked certificates"
          description="The certificate authority has revoked no certificate on this list. Every certificate it issued is still accepted."
        />
      </template>
    </Card>
    <Card
      v-else
      key="revoked-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          ref="tableEl"
          v-bind="tableProps"
          :loading="loading"
          sortable
          :bordered="false"
          aria-label="Revoked certificates"
        >
          <template #cell-serialNumber="{ value }">
            <CopyText
              :value="value"
              :aria-label="`Copy serial number ${value}`"
              size="small"
            />
          </template>
          <template #cell-revokedAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #empty>
            <EmptyState
              size="medium"
              icon="az az-filter-off"
              title="No matching certificates"
              description="No revoked certificate matches these filters."
            >
              <template #actions>
                <Button
                  label="Clear filters"
                  variant="outline"
                  size="small"
                  @click="clearFilters"
                />
              </template>
            </EmptyState>
          </template>
          <template #pagination>
            <DataTablePagination
              v-bind="paginationProps"
              manual
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
