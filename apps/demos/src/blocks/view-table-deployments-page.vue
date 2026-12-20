<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionControls from '@aziontech/ui/collection-controls'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, nextTick, ref, watch } from 'vue'

  import { type Deployment, deploymentColumnsOf, deploymentPropertiesOf } from './view-table.deployments'
  import { columnGroupsOf } from './view-table.resource-table'
  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'
  import { useSample } from './view-table.use-sample'
  import DeploymentsTable from './view-table-deployments-table.vue'

  export interface DeploymentsPageProps {
    /** The runs to list, newest first; filtered, sorted and paged in the browser. Left out, the sample loads and renders. */
    deployments?: Deployment[]
    /** A request is in flight: with no runs it is the first load, with runs a refresh. */
    loading?: boolean
    /** Why the runs could not load; the failed state of the list, with Try again, replaces the table. */
    error?: string
    /** The Documentation link; empty hides it. */
    docsHref?: string
    /** The promote request is in flight: the dialog stays open and Promote spins; when it ends with no `promoteError`, the dialog closes. */
    promoting?: boolean
    /** Why the promotion was refused, shown in a danger alert in the dialog, which stays open. */
    promoteError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TableCopy>
  }

  const props = withDefaults(defineProps<DeploymentsPageProps>(), {
    deployments: undefined,
    loading: false,
    error: '',
    docsHref: '',
    promoting: false,
    promoteError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    open: [event: Event, deployment: Deployment]
    redeploy: [event: Event, deployment: Deployment]
    promote: [event: MouseEvent, deployment: Deployment]
  }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
  const columns = computed(() => deploymentColumnsOf(copy.value))
  const columnGroups = computed(() => columnGroupsOf(copy.value, columns.value))

  const { sample, pending: samplePending } = useSample(
    () => !props.deployments && !props.loading && !props.error
  )
  const waiting = computed(() => props.loading || samplePending.value)
  const items = computed<Deployment[]>(
    () => props.deployments ?? sample.value?.sampleDeployments ?? []
  )

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    filtersActive,
    clearFilters,
    loading: fetching
  } = useCollection({
    items,
    columns,
    filtering: { fields: ['version', 'id', 'project', 'environment', 'author', 'status'] },
    propertyFiltering: { properties: () => deploymentPropertiesOf(copy.value, items.value) },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'deployments-table',
      defaults: { columns: [{ id: 'id', visible: false }], resizableColumns: false }
    },
    url: true
  })

  const firstLoad = computed(() => waiting.value && items.value.length === 0)
  const blocked = computed(() => firstLoad.value || props.error !== '')
  const empty = computed<boolean>(
    () => !waiting.value && (status.value === 'empty' || status.value === 'no-match')
  )
  const noRuns = computed(() => status.value === 'empty' && !waiting.value)

  const deploymentsTableEl = ref<InstanceType<typeof DeploymentsTable> | null>(null)
  const exportCsv = () => deploymentsTableEl.value?.exportCsv('deployments.csv')

  const pendingPromotion = ref<Deployment | null>(null)
  const promoteOpen = ref(false)

  const confirmPromote = async (event: MouseEvent) => {
    const promoted = pendingPromotion.value
    if (!promoted || props.promoting) return
    emit('promote', event, promoted)
    await nextTick()
    if (!props.promoting && !props.promoteError) promoteOpen.value = false
  }

  watch(
    () => props.promoting,
    (now, before) => {
      if (!before || now || props.promoteError) return
      promoteOpen.value = false
    }
  )

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: Deployment) => {
    if (value === 'view') emit('open', event, row)
    if (value === 'redeploy') emit('redeploy', event, row)
    if (value === 'promote') {
      pendingPromotion.value = row
      promoteOpen.value = true
    }
  }
</script>

<template>
  <div
    data-block="view/view-table"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="copy.deploymentsTitle"
        :description="copy.deploymentsDescription"
      >
        <template #actions>
          <Button
            v-if="docsHref"
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            :href="docsHref"
            target="_blank"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            :show-clear="false"
            :label="copy.filterDeployments"
            :loading="waiting || fetching"
            :disabled="blocked"
            preferences-type="menus"
            :column-groups="columnGroups"
            @refresh="(event: MouseEvent) => emit('refresh', event)"
            @download="exportCsv"
          />
          <section
            :data-empty="empty || error !== '' || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Card
              :padded="false"
              class="flex-1"
            >
              <ListState
                class="flex-1"
                :error="error"
                :error-title="copy.deploymentsErrorTitle"
                :count="noRuns ? 0 : 1"
                :empty-title="copy.deploymentsEmptyTitle"
                @retry="(event: MouseEvent) => emit('retry', event)"
              >
                <template #empty>
                  <EmptyState
                    role="none"
                    size="medium"
                    class="flex-1"
                    icon="az az-cloud-upload"
                    :title="copy.deploymentsEmptyTitle"
                    :description="copy.deploymentsEmptyDescription"
                  >
                    <template
                      v-if="docsHref"
                      #actions
                    >
                      <Button
                        :label="copy.documentation"
                        :aria-label="copy.documentationAriaLabel"
                        icon="az az-book"
                        variant="outline"
                        size="small"
                        :href="docsHref"
                        target="_blank"
                      />
                    </template>
                  </EmptyState>
                </template>
              </ListState>
              <DeploymentsTable
                v-if="!error && !noRuns"
                ref="deploymentsTableEl"
                :table-props="tableProps"
                :pagination-props="paginationProps"
                :loading="firstLoad || (fetching && items.length === 0)"
                :filtered="filtersActive"
                :labels="labels"
                @open="(event, row) => emit('open', event, row)"
                @action="(event, { value, row }) => onRowAction(event, value, row)"
                @clear-filters="clearFilters"
              />
            </Card>
          </section>
        </section>
      </section>
    </div>
    <ConfirmDialog
      v-model:open="promoteOpen"
      :title="copy.promoteToProduction"
      variant="primary"
      size="medium"
      :confirm-label="copy.promote"
      :loading="promoting"
      @confirm="confirmPromote"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <Alert
          v-if="promoteError"
          severity="danger"
          :label="promoteError"
        />
        <p class="m-0 text-body-sm text-(--text-muted)">
          {{
            copy.promoteDescription(
              pendingPromotion?.version ?? '',
              pendingPromotion?.project ?? ''
            )
          }}
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
