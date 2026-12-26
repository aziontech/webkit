<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import ListState from '@aziontech/ui/list-state'
  import PageHeader from '@aziontech/ui/page-header'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { CollectionFetchParams, CollectionFetchResult } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import { REVOCATION_LISTS_COPY, type RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
  import {
    countLabel,
    revocationStatus,
    STATUS_SEVERITY,
    statusLabel
  } from './view-revocation-lists.revocation-status'
  import { type RevocationListRow, sampleRowFrom } from './view-revocation-lists.revocation-table'
  import { sampleRevocationLists } from './view-revocation-lists.sample'
  import { useCloseOnSuccess } from './view-revocation-lists.use-close-on-success'
  import { useRevocationClock } from './view-revocation-lists.use-revocation-clock'
  import { useRevocationCollection } from './view-revocation-lists.use-revocation-collection'
  import { useRowMenuFocus } from './view-revocation-lists.use-row-menu-focus'
  import DeleteRevocationListDialog from './view-revocation-lists-delete-revocation-list-dialog.vue'
  import RevocationListControls from './view-revocation-lists-revocation-list-controls.vue'
  import RevocationListDrawer from './view-revocation-lists-revocation-list-drawer.vue'
  import RevocationListRowActions from './view-revocation-lists-revocation-list-row-actions.vue'
  import RevocationListsEmpty from './view-revocation-lists-revocation-lists-empty.vue'

  /** Whether a list is still in date: Expiring soon within seven days of its next update. */
  export type RevocationListStatus = 'Current' | 'Expiring soon' | 'Expired'

  /** A workload that checks client certificates against a list. */
  export interface RevocationListWorkload {
    /** Workload ID, used in its link. */
    id: string
    /** Workload name. */
    name: string
  }

  /** One certificate revocation list, a row of the table. */
  export interface RevocationList {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** Display name, unique in the account, linked to the list's page. */
    name: string
    /** The common name of the certificate authority that published it. */
    issuer: string
    /** When the issuer published this list. */
    lastUpdate: Date
    /** When the issuer publishes the next one; null when the list names no date. */
    nextUpdate: Date | null
    /** How many certificates it revokes. */
    revokedCount: number
    /** The workloads whose mutual TLS checks client certificates against it. */
    usedBy: RevocationListWorkload[]
    /** When it was uploaded or replaced last. */
    modifiedAt: Date
    /** Who uploaded or replaced it last. */
    modifiedBy: string
  }

  /** One certificate a list revokes. */
  export interface RevokedCertificate {
    /** The serial number in uppercase hexadecimal. */
    serialNumber: string
    /** When the issuer revoked it. */
    revokedAt: Date
    /** The RFC 5280 reason code; null when the list gives none. */
    reason: number | null
  }

  /** A list with its CRL number and its entries, for its own page. */
  export interface RevocationListDetail extends RevocationList {
    /** The CRL number in hexadecimal; empty when the list has none. */
    number: string
    /** The certificates it revokes. */
    revoked: RevokedCertificate[]
  }

  /** What Create and Replace send: the PEM and what the browser read from it. */
  export interface RevocationListValues {
    /** The list's name; on replace, the current name. */
    name: string
    /** The list in PEM, as pasted or converted from the uploaded DER file. */
    pem: string
    /** The issuer read from the list. */
    issuer: string
    /** When the issuer published it. */
    lastUpdate: Date
    /** When the issuer publishes the next one. */
    nextUpdate: Date | null
    /** The CRL number. */
    number: string
    /** How many certificates it revokes. */
    revokedCount: number
  }

  export type ViewRevocationListsLabels = Partial<RevocationListsCopy>

  export interface ViewRevocationListsProps {
    /** The lists; filtered, sorted and paged in the browser. Left out, the sample renders. */
    revocationLists?: RevocationList[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the lists could not load; a danger alert with Try again replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The time statuses are computed against. Left out, the sample clock with the sample, the current time otherwise. */
    now?: Date
    /** The create or replace request is in flight: the drawer locks and its button spins. */
    saving?: boolean
    /** Why the create or replace failed, shown in the drawer; the form keeps its values. */
    saveError?: string
    /** The delete request is in flight: the dialog stays open and Delete spins. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog in place of the warning. */
    deleteError?: string
    /** The list pasted when the drawer opens, for a preview. */
    defaultPem?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `revocationLists`. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<RevocationList>>
    /** Copy that replaces the English defaults, key by key. */
    labels?: ViewRevocationListsLabels
  }

  const props = withDefaults(defineProps<ViewRevocationListsProps>(), {
    revocationLists: undefined,
    loading: false,
    error: '',
    defaultText: '',
    now: undefined,
    saving: false,
    saveError: '',
    deleting: false,
    deleteError: '',
    defaultPem: '',
    fetch: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: Event, values: RevocationListValues]
    replace: [event: Event, payload: { list: RevocationList; values: RevocationListValues }]
    delete: [event: Event, list: RevocationList]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [event: Event, payload: { value: DropdownMenuItemValue; list: RevocationList }]
  }>()

  const createOpen = defineModel<boolean>('createOpen', { default: false })
  const replaceKey = defineModel<string | null>('replaceKey', { default: null })

  const { formatNumber } = useLocale()
  const copy = computed<RevocationListsCopy>(() => ({ ...REVOCATION_LISTS_COPY, ...props.labels }))
  const clock = useRevocationClock(
    () => props.now,
    () => Boolean(props.revocationLists || props.fetch)
  )
  const relativeNow = computed(
    () => props.now ?? (props.revocationLists || props.fetch ? undefined : clock.value)
  )
  const statusOf = (list: RevocationList) => revocationStatus(list.nextUpdate, clock.value)
  const withStatus = (list: RevocationList): RevocationListRow => ({
    ...list,
    status: statusOf(list)
  })

  const sampleRows = ref<RevocationList[]>(sampleRevocationLists)
  const sampleMode = computed(() => props.revocationLists === undefined && !props.fetch)
  const items = computed(() =>
    (
      props.revocationLists ?? (props.fetch || props.loading || props.error ? [] : sampleRows.value)
    ).map(withStatus)
  )

  const collection = useRevocationCollection({
    items,
    fetch: props.fetch,
    withStatus,
    copy,
    defaultText: props.defaultText
  })
  const { paginationProps, tableProps, propertyFilterProps, preferencesProps } = collection
  const { status, matchingItems, filtersActive, clearFilters, refresh } = collection
  const { error: fetchError, loading: fetching } = collection

  const failure = computed(() =>
    props.error || fetchError.value ? props.error || copy.value.loadError : ''
  )
  const firstLoad = computed(
    () =>
      (props.loading && !items.value.length) || (fetching.value && !tableProps.value.data.length)
  )
  const blocked = computed(() => firstLoad.value || failure.value !== '')
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )
  const loadedRows = computed<RevocationList[]>(() => [...items.value, ...tableProps.value.data])
  const takenNames = computed(() => [...new Set(loadedRows.value.map((list) => list.name))])
  const picked = ref<RevocationList | null>(null)
  const replacing = computed(() => {
    if (replaceKey.value === null) return null
    if (picked.value?.id === replaceKey.value) return picked.value
    return loadedRows.value.find((list) => list.id === replaceKey.value) ?? null
  })
  const drawerOpen = computed({
    get: () => createOpen.value || replacing.value !== null,
    set: (open: boolean) => {
      if (open) return
      createOpen.value = false
      replaceKey.value = null
    }
  })

  const reloadPage = () => (props.fetch ? refresh() : undefined)
  const reload = (event: MouseEvent, name: 'refresh' | 'retry') => {
    void reloadPage()
    if (name === 'refresh') emit('refresh', event)
    else emit('retry', event)
  }

  const tableEl = ref<TableExposed<RevocationListRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'revocation-lists.csv' })

  const pending = ref<RevocationList | null>(null)
  const deleteOpen = ref(false)
  useCloseOnSuccess(
    deleteOpen,
    () => props.deleting,
    () => props.deleteError,
    reloadPage
  )
  useCloseOnSuccess(
    drawerOpen,
    () => props.saving,
    () => props.saveError,
    reloadPage
  )

  const rootEl = ref<HTMLElement | null>(null)
  useRowMenuFocus(drawerOpen, rootEl, () => replaceKey.value ?? '')

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: RevocationList) => {
    if (value === 'replace') {
      picked.value = row
      replaceKey.value = row.id
    } else if (value === 'delete') {
      pending.value = row
      deleteOpen.value = true
    } else emit('row-action', event, { value, list: row })
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: RevocationList) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'view', list: row })
  }

  const toSampleRow = (values: RevocationListValues, base?: RevocationList) =>
    sampleRowFrom(values, clock.value, String(7_120_400 + sampleRows.value.length), base)

  const onSubmit = (event: Event, values: RevocationListValues) => {
    const list = replacing.value
    if (list) emit('replace', event, { list, values })
    else emit('create', event, values)
    if (!sampleMode.value) return
    sampleRows.value = list
      ? sampleRows.value.map((row) => (row.id === list.id ? toSampleRow(values, row) : row))
      : [...sampleRows.value, toSampleRow(values)]
    drawerOpen.value = false
  }

  const confirmDelete = (event: Event) => {
    const list = pending.value
    if (!list || props.deleting) return
    emit('delete', event, list)
    if (!sampleMode.value) return
    sampleRows.value = sampleRows.value.filter((item) => item.id !== list.id)
    deleteOpen.value = false
  }
</script>

<template>
  <div
    ref="rootEl"
    data-block="view/view-revocation-lists"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/certificate-revocation-lists"
            target="_blank"
          />
          <Button
            v-if="failure || loading || status !== 'empty'"
            :label="copy.createRevocationList"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="createOpen = true"
          />
        </template>
      </PageHeader>
      <section
        :data-empty="empty || undefined"
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
      >
        <RevocationListControls
          :property-filter-props="propertyFilterProps"
          :preferences-props="preferencesProps"
          :label="copy.filterRevocationLists"
          :labels="labels"
          :loading="loading || fetching"
          :disabled="blocked"
          :download-disabled="blocked || !matchingItems.length"
          @refresh="(event: MouseEvent) => reload(event, 'refresh')"
          @download="exportCsv"
        />
        <Alert
          v-if="failure"
          severity="danger"
          :label="failure"
          :action-label="copy.retry"
          @action="(event: MouseEvent) => reload(event, 'retry')"
        />
        <RevocationListsEmpty
          v-else-if="status === 'empty' && !loading"
          class="flex-1"
          key="lists-empty"
          :labels="labels"
          @create="createOpen = true"
        />
        <Card
          v-else
          key="lists-table"
          :padded="false"
          class="flex-1"
        >
          <template #default>
            <ConfigProvider
              :now="relativeNow"
              class="flex min-h-0 flex-1 flex-col"
            >
              <DataTable
                ref="tableEl"
                v-bind="tableProps"
                :loading="firstLoad"
                sortable
                :bordered="false"
                @row-click="onRowOpen"
                @row-remove="(event, row) => onRowAction(event, 'delete', row)"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    :to="`/certificate-revocation-lists/${row.id}`"
                    :destination="copy.listDestination"
                  />
                </template>
                <template #cell-status="{ row }">
                  <TableCellStatus
                    :label="statusLabel(copy, statusOf(row))"
                    :severity="STATUS_SEVERITY[statusOf(row)]"
                  />
                </template>
                <template #cell-revokedCount="{ value }">
                  <span class="tabular-nums"><bdi>{{ formatNumber(value) }}</bdi></span>
                </template>
                <template #cell-usedBy="{ row }">
                  <span v-if="row.usedBy.length">{{
                    countLabel(row.usedBy.length, copy.workloadNoun, formatNumber)
                  }}</span>
                  <span
                    v-else
                    class="text-(--text-muted)"
                    >{{ copy.notInUse }}</span
                  >
                </template>
                <template #cell-nextUpdate="{ value }">
                  <TableCellTime :value="value ?? ''" />
                </template>
                <template #cell-id="{ value }">
                  <TableCellId
                    :value="value"
                    :resource="copy.resourceNoun"
                  />
                </template>
                <template #cell-actions="{ row }">
                  <RevocationListRowActions
                    :name="row.name"
                    :data-row-key="row.id"
                    :labels="labels"
                    @select="(event, value) => onRowAction(event, value, row)"
                  />
                </template>
                <template #empty>
                  <ListState
                    size="medium"
                    :count="tableProps.data.length"
                    :filtered="filtersActive"
                    :no-match="copy.noMatchTitle"
                    :no-match-description="copy.noMatchDescription"
                  >
                    <template #no-match-actions>
                      <Button
                        :label="copy.clearFilters"
                        variant="secondary"
                        size="small"
                        @click="clearFilters"
                      />
                    </template>
                  </ListState>
                </template>
                <template #pagination>
                  <DataTablePagination
                    v-bind="paginationProps"
                    manual
                  />
                </template>
              </DataTable>
            </ConfigProvider>
          </template>
        </Card>
      </section>
    </div>
    <RevocationListDrawer
      v-model:open="drawerOpen"
      :replacing="replacing"
      :taken-names="takenNames"
      :loading="saving"
      :error="saveError"
      :now="clock"
      :default-pem="defaultPem"
      :labels="labels"
      @submit="onSubmit"
    />
    <DeleteRevocationListDialog
      v-model:open="deleteOpen"
      :list="pending"
      :deleting="deleting"
      :error="deleteError"
      :labels="labels"
      @confirm="confirmDelete"
    />
  </div>
</template>
