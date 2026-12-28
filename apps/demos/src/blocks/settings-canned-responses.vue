<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { type TableColumn } from '@aziontech/ui/table'
  import Tooltip from '@aziontech/ui/tooltip'
  import {
    type FilteringProperty,
    type PropertyFilterQuery,
    useCollection
  } from '@aziontech/ui/use-collection'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import { CANNED_RESPONSES_COPY, type CannedResponsesCopy } from './settings-canned-responses.canned-responses-copy'
  import ResponseDrawer from './settings-canned-responses-response-drawer.vue'
  import ResponsesTable, { type CannedResponsesAction } from './settings-canned-responses-responses-table.vue'

  /** Who can insert a response: its author, the author's team, or every agent of the account. */
  export type CannedResponsesVisibility = 'personal' | 'team' | 'everyone'

  /** A ticket status a response can set when an agent sends it. */
  export type CannedResponsesTicketStatus = 'New' | 'Open' | 'Pending' | 'On hold' | 'Solved'

  /** One saved reply. */
  export interface CannedResponsesResponse {
    /** Stable key. */
    id: string
    /** Name agents search for; unique in the list. */
    title: string
    /** Folder it is filed under; empty when it has none. */
    folder: string
    /** Who can insert it. */
    visibility: CannedResponsesVisibility
    /** The reply in Markdown, with placeholders written in double braces. */
    body: string
    /** The status the ticket moves to when the reply is sent; null leaves it as it is. */
    status: CannedResponsesTicketStatus | null
    /** When an agent last inserted it, or null when it was never used. */
    lastUsedAt: Date | null
    /** How many times agents inserted it. */
    usageCount: number
  }

  /** A value the app fills in when an agent inserts the response. */
  export interface CannedResponsesPlaceholder {
    /** The path written between double braces, such as ticket.requester.name. */
    value: string
    /** What it stands for, shown in the Insert placeholder menu. */
    label: string
    /** Menu group it is listed under, such as Ticket or Requester. */
    group: string
  }

  /** What Save response sends. */
  export interface CannedResponsesValues {
    /** Trimmed title. */
    title: string
    /** Trimmed folder, an existing one or a new one; empty for none. */
    folder: string
    /** Who can insert it. */
    visibility: CannedResponsesVisibility
    /** The Markdown body. */
    body: string
    /** The status to set when the reply is sent, or null to leave it. */
    status: CannedResponsesTicketStatus | null
  }

  export type CannedResponsesLabels = Partial<CannedResponsesCopy>

  export interface CannedResponsesProps {
    /** The responses to list; filtered, sorted and paged in the browser. Left out, the page shows its first-use state. */
    responses?: CannedResponsesResponse[]
    /** The placeholders the editor offers. Left out, the editor shows no Insert placeholder menu. */
    placeholders?: CannedResponsesPlaceholder[]
    /** A request is in flight: with no responses it is the first load, with responses a refresh. */
    loading?: boolean
    /** Why the responses could not load: a 403 shows the permission state, a 404 not found, anything else a danger alert with Try again. */
    error?: ResourceErrorInput
    /** The save request is in flight; the drawer's fields lock and Save response spins. */
    saving?: boolean
    /** Why the last save failed; a danger alert at the top of the drawer, the values kept. */
    saveError?: string
    /** The moment Last used counts from. Left out, the real clock. */
    now?: Date
    /** Filter tokens applied on mount, for a link that opens the list already filtered. */
    defaultQuery?: PropertyFilterQuery
    /** The delete request is in flight: the dialog stays open and Delete response spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog, which stays open for another try. */
    deleteError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CannedResponsesLabels
  }

  const props = withDefaults(defineProps<CannedResponsesProps>(), {
    responses: () => [],
    placeholders: () => [],
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    deleting: false,
    deleteError: '',
    now: undefined,
    defaultQuery: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: Event, values: CannedResponsesValues]
    update: [event: Event, response: CannedResponsesResponse, values: CannedResponsesValues]
    duplicate: [event: MouseEvent | KeyboardEvent, response: CannedResponsesResponse]
    remove: [event: MouseEvent, response: CannedResponsesResponse]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const editorOpen = defineModel<boolean>('editorOpen', { default: false })
  const editingKey = defineModel<string | null>('editingKey', { default: null })

  const copy = computed<CannedResponsesCopy>(() => ({ ...CANNED_RESPONSES_COPY, ...props.labels }))

  const items = computed<CannedResponsesResponse[]>(() => props.responses)

  const folders = computed(() =>
    [...new Set(items.value.map((item) => item.folder).filter(Boolean))].sort()
  )

  const visibilityLabels = computed<Record<CannedResponsesVisibility, string>>(() => ({
    personal: copy.value.visibilityPersonal,
    team: copy.value.visibilityTeam,
    everyone: copy.value.visibilityEveryone
  }))

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'title',
      header: copy.value.columnTitle,
      sortable: true,
      principal: true,
      hideable: false
    },
    {
      accessorKey: 'folder',
      header: copy.value.columnFolder,
      sortable: true,
      minWidth: 140,
      narrow: false
    },
    {
      accessorKey: 'visibility',
      header: copy.value.columnVisibility,
      minWidth: 120,
      narrow: false
    },
    { accessorKey: 'lastUsedAt', header: copy.value.columnLastUsed, sortable: true, minWidth: 130 },
    {
      accessorKey: 'usageCount',
      header: copy.value.columnUses,
      sortable: true,
      align: 'end',
      minWidth: 88,
      narrow: false
    },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const properties = computed<FilteringProperty[]>(() => [
    {
      key: 'folder',
      label: copy.value.columnFolder,
      options: folders.value.map((value) => ({ value }))
    },
    {
      key: 'visibility',
      label: copy.value.columnVisibility,
      options: Object.entries(visibilityLabels.value).map(([value, label]) => ({ value, label }))
    }
  ])

  const { paginationProps, tableProps, propertyFilterProps, status, filtersActive, clearFilters } =
    useCollection({
      items,
      columns,
      filtering: { fields: ['title', 'body', 'folder'] },
      propertyFiltering: { properties, defaultQuery: props.defaultQuery },
      sorting: { defaultState: [{ id: 'usageCount', desc: true }] },
      pagination: { pageSize: 25, pageSizeOptions: [25, 50, 100] }
    })

  const loadFailed = computed(() => Boolean(props.error))
  const errorKind = computed(() => resourceErrorKind(props.error))
  const blockedState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle,
          description: copy.value.permissionDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle,
          description: copy.value.notFoundDescription
        }
  )
  const firstUse = computed(() => !props.loading && !loadFailed.value && status.value === 'empty')
  const empty = computed<boolean>(() => !props.loading && status.value === 'no-match')
  const refreshing = computed(() => props.loading && items.value.length > 0)

  const editing = computed(() =>
    editingKey.value ? (items.value.find((item) => item.id === editingKey.value) ?? null) : null
  )
  const otherTitles = computed(() =>
    items.value.filter((item) => item.id !== editing.value?.id).map((item) => item.title)
  )

  const openEditor = (key: string | null) => {
    editingKey.value = key
    editorOpen.value = true
  }

  watch(
    () => props.saving,
    (now, before) => {
      if (before && !now && !props.saveError) editorOpen.value = false
    }
  )

  const saveFailure = ref(editorOpen.value ? props.saveError : '')
  watch(editorOpen, (isOpen) => {
    if (isOpen) saveFailure.value = ''
  })
  watch([() => props.saving, () => props.saveError], ([saving, failure]) => {
    saveFailure.value = saving || !editorOpen.value ? '' : failure
  })

  const pending = ref<CannedResponsesResponse | null>(null)
  const removeOpen = ref(false)
  const deleteFailure = ref('')
  const pendingListed = computed(() =>
    props.responses.some((item) => item.id === pending.value?.id)
  )
  watch(removeOpen, (isOpen) => {
    if (isOpen) deleteFailure.value = ''
  })
  watch([() => props.deleting, () => props.deleteError], ([busy, failure], [wasBusy]) => {
    deleteFailure.value = busy || !removeOpen.value ? '' : failure
    if (wasBusy && !busy && !failure) removeOpen.value = false
  })
  watch(pendingListed, (listed) => {
    if (!listed) removeOpen.value = false
  })

  const onAction = (
    event: MouseEvent | KeyboardEvent,
    action: CannedResponsesAction,
    response: CannedResponsesResponse
  ) => {
    if (action === 'edit') openEditor(response.id)
    if (action === 'duplicate') emit('duplicate', event, response)
    if (action === 'remove') {
      pending.value = response
      removeOpen.value = true
    }
  }

  const onSave = (event: Event, values: CannedResponsesValues) => {
    if (editing.value) emit('update', event, editing.value, values)
    else emit('create', event, values)
  }

  const remove = (event: MouseEvent) => {
    const response = pending.value
    if (!response || props.deleting) return
    emit('remove', event, response)
  }
</script>

<template>
  <ConfigProvider
    data-block="settings/settings-canned-responses"
    :now="now"
    class="flex flex-1 flex-col"
  >
    <div class="layout-boundary flex flex-1 flex-col">
      <div class="layout-column flex flex-1 flex-col">
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template
            v-if="!firstUse"
            #actions
          >
            <Button
              :label="copy.newResponse"
              icon="az az-plus"
              variant="primary"
              size="medium"
              @click="openEditor(null)"
            />
          </template>
        </PageHeader>

        <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <header
            v-if="!loadFailed && !firstUse"
            class="flex flex-wrap items-start gap-(--layout-group-gap)"
          >
            <div class="flex min-w-0 grow basis-(--container-2xs)">
              <PropertyFilter
                v-bind="propertyFilterProps"
                :placeholder="copy.searchResponses"
                :aria-label="copy.searchResponses"
              />
            </div>
            <Tooltip
              :content="copy.refresh"
              class="shrink-0"
            >
              <IconButton
                icon="az az-refresh"
                variant="outline"
                size="medium"
                :loading="refreshing"
                :aria-label="copy.refresh"
                @click="emit('refresh', $event)"
              />
            </Tooltip>
          </header>

          <Alert
            v-if="loadFailed && errorKind === 'generic'"
            severity="danger"
            :label="resourceErrorMessage(error)"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />

          <Card
            v-else-if="loadFailed"
            key="card-blocked"
            :padded="false"
            class="flex-1"
            data-testid="settings-canned-responses__blocked"
            :data-type="errorKind"
          >
            <template #default>
              <EmptyState
                size="medium"
                class="flex-1"
                :icon="blockedState.icon"
                :title="blockedState.title"
                :description="blockedState.description"
              />
            </template>
          </Card>

          <Card
            key="card-empty"
            v-else-if="firstUse"
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <EmptyState
                size="medium"
                class="flex-1"
                icon="az az-reply"
                :title="copy.emptyTitle"
                :description="copy.emptyDescription"
              >
                <template #actions>
                  <Button
                    :label="copy.newResponse"
                    icon="az az-plus"
                    variant="primary"
                    size="small"
                    @click="openEditor(null)"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <ResponsesTable
            key="card-table"
            v-else
            :data-empty="empty || undefined"
            class="data-[empty]:flex-1"
            :table-props="tableProps"
            :pagination-props="paginationProps"
            :loading="loading"
            :visibility-labels="visibilityLabels"
            :filtered="filtersActive"
            :labels="labels"
            @action="onAction"
            @clear="clearFilters"
          />
        </section>
      </div>

      <ResponseDrawer
        v-model:open="editorOpen"
        :response="editing"
        :folders="folders"
        :titles="otherTitles"
        :placeholders="placeholders"
        :saving="saving"
        :save-error="saveFailure"
        :visibility-labels="visibilityLabels"
        :labels="labels"
        @save="onSave"
      />

      <ConfirmDialog
        v-model:open="removeOpen"
        variant="danger"
        :title="copy.deleteDialogTitle(pending?.title ?? '')"
        :description="copy.deleteDialogDescription(pending?.title ?? '')"
        :confirm-label="copy.deleteResponse"
        size="small"
        :loading="deleting"
        @confirm="remove"
      >
        <template
          v-if="deleteFailure"
          #default
        >
          <Alert
            severity="danger"
            :label="deleteFailure"
          />
        </template>
      </ConfirmDialog>
    </div>
  </ConfigProvider>
</template>
