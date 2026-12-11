<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { type TableColumn } from '@aziontech/ui/table'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './account-personal-tokens.personal-tokens-copy'
  import { sampleNow, sampleTokens } from './account-personal-tokens.sample'
  import CreateTokenDrawer from './account-personal-tokens-create-token-drawer.vue'
  import TokenSecretDialog from './account-personal-tokens-token-secret-dialog.vue'
  import TokensTable, { type PersonalTokensRow } from './account-personal-tokens-tokens-table.vue'

  /** One personal token of the signed-in person. */
  export interface PersonalTokensToken {
    /** Stable key. */
    id: string
    /** Display name. */
    name: string
    /** What the token is for; empty reads No description. */
    description: string
    /** When it was created. */
    createdAt: Date
    /** Who created it, shown under the creation time. */
    createdBy: string
    /** When it stops working. */
    expiresAt: Date
    /** The last request it signed, or null when it was never used. */
    lastUsedAt: Date | null
    /** Whether it was revoked. */
    revoked: boolean
  }

  /** What Create personal token sends: the name, the description and the lifetime in days. */
  export interface PersonalTokensCreateValues {
    /** Trimmed name, unique in the list. */
    name: string
    /** Trimmed description, may be empty. */
    description: string
    /** Days until the token expires, rounded up. */
    expiresInDays: number
    /** The moment the token expires; send it as an ISO 8601 string. */
    expiresAt: Date
  }

  /** The token the create request returned, shown once in the reveal dialog. */
  export interface PersonalTokensSecret {
    /** The token's name. */
    name: string
    /** The secret value. */
    secret: string
  }

  /** The page's own copy; any key replaces the English default. */
  export type PersonalTokensLabels = Partial<PersonalTokensCopy>

  export interface PersonalTokensProps {
    /** The tokens to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    tokens?: PersonalTokensToken[]
    /** A request is in flight: with no tokens it is the first load, with tokens a refresh. */
    loading?: boolean
    /** Why the tokens could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** The create request is in flight; the drawer's fields lock and its submit spins. */
    creating?: boolean
    /** The moment statuses, the expiry hint and the relative times count from. Left out, the sample clock with the sample, the real clock with your tokens. */
    now?: Date
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: PersonalTokensLabels
  }

  const props = withDefaults(defineProps<PersonalTokensProps>(), {
    tokens: undefined,
    loading: false,
    error: '',
    creating: false,
    now: undefined,
    defaultText: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    create: [event: Event, values: PersonalTokensCreateValues]
    revoke: [event: MouseEvent, token: PersonalTokensToken]
    delete: [event: MouseEvent, token: PersonalTokensToken]
  }>()

  const secretModel = defineModel<PersonalTokensSecret | null>('secret', { default: null })

  interface TokenStatus {
    label: string
    severity: TagSeverity
  }

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const DAY = 86_400_000
  const referenceTime = computed(() => (props.now ?? sampleNow).getTime())
  const clock = computed(
    () => props.now ?? (props.tokens || props.loading || props.error ? undefined : sampleNow)
  )
  const daysFrom = (days: number) => new Date(referenceTime.value + days * DAY)

  const { formatDate: formatLocaleDate } = useLocale()

  const formatDate = (date: Date) =>
    formatLocaleDate(date, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    })

  const source = computed<PersonalTokensToken[]>(
    () => props.tokens ?? (props.loading || props.error ? [] : sampleTokens)
  )
  const items = ref<PersonalTokensToken[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const statusOf = (token: PersonalTokensToken): TokenStatus => {
    if (token.revoked) return { label: copy.value.statusRevoked, severity: 'neutral' }
    const left = Math.ceil((token.expiresAt.getTime() - referenceTime.value) / DAY)
    if (left <= 0) return { label: copy.value.statusExpired, severity: 'danger' }
    if (left <= 7) return { label: copy.value.statusExpiresIn(left), severity: 'warning' }
    return { label: copy.value.statusActive, severity: 'success' }
  }

  const rows = computed<PersonalTokensRow[]>(() =>
    items.value.map((token) => ({
      ...token,
      status: statusOf(token).label,
      expires: formatDate(token.expiresAt)
    }))
  )

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.name,
      sortable: true,
      principal: true,
      hideable: false
    },
    { accessorKey: 'description', header: copy.value.descriptionColumn, grow: 2, minWidth: 200 },
    {
      accessorKey: 'status',
      header: copy.value.status,
      sortable: true,
      minWidth: 160,
      narrow: false
    },
    { accessorKey: 'expires', header: copy.value.expires, minWidth: 130 },
    { accessorKey: 'lastUsedAt', header: copy.value.lastUsed, minWidth: 140 },
    { accessorKey: 'createdAt', header: copy.value.created, sortable: true, minWidth: 160 },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.name },
    { key: 'description', label: copy.value.descriptionColumn },
    {
      key: 'status',
      label: copy.value.status,
      options: [...new Set(rows.value.map((row) => row.status))].sort().map((value) => ({ value }))
    }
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
    items: rows,
    columns,
    filtering: { fields: ['name', 'description', 'status'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'personal-tokens' }
  })

  const tokensTableEl = ref<InstanceType<typeof TokensTable> | null>(null)
  const exportCsv = () => tokensTableEl.value?.exportCsv()

  const loadFailed = computed(() => props.error !== '')
  const refreshing = computed(() => props.loading && items.value.length > 0)

  const createOpen = ref(false)
  const submitting = computed(() => props.creating)

  const openCreate = () => {
    createOpen.value = true
  }

  watch(secretModel, (next) => {
    if (next) createOpen.value = false
  })

  const pending = ref<PersonalTokensToken | null>(null)
  const revokeOpen = ref(false)
  const deleteOpen = ref(false)

  const onAction = (value: DropdownMenuItemValue, row: PersonalTokensRow) => {
    pending.value = items.value.find((token) => token.id === row.id) ?? null
    if (value === 'revoke') revokeOpen.value = true
    if (value === 'delete') deleteOpen.value = true
  }

  const revoke = (event: MouseEvent) => {
    const token = pending.value
    if (!token) return
    items.value = items.value.map((item) =>
      item.id === token.id ? { ...item, revoked: true } : item
    )
    revokeOpen.value = false
    emit('revoke', event, token)
  }

  const remove = (event: MouseEvent) => {
    const token = pending.value
    if (!token) return
    items.value = items.value.filter((item) => item.id !== token.id)
    deleteOpen.value = false
    emit('delete', event, token)
  }
</script>

<template>
  <ConfigProvider
    data-block="account/account-personal-tokens"
    :now="clock"
  >
    <div class="layout-boundary">
      <div class="layout-column flex flex-col">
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
              href="https://example.com/docs/personal-tokens"
              target="_blank"
            />
            <Button
              :label="copy.createToken"
              icon="az az-plus"
              variant="primary"
              size="medium"
              @click="openCreate"
            />
          </template>
        </PageHeader>

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <header
            v-if="!loadFailed && (loading || status !== 'empty')"
            class="flex flex-wrap items-start gap-(--layout-group-gap)"
          >
            <div class="flex min-w-0 grow basis-(--container-2xs)">
              <PropertyFilter
                v-bind="propertyFilterProps"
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
                  :loading="refreshing"
                  :aria-label="copy.refresh"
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

          <Alert
            v-if="loadFailed"
            severity="danger"
          >
            {{ error }}
            <template #actions>
              <Button
                :label="copy.retry"
                variant="secondary"
                size="small"
                @click="emit('retry', $event)"
              />
            </template>
          </Alert>

          <Card
            key="card-1"
            v-else-if="!loading && status === 'empty'"
            :padded="false"
          >
            <template #default>
              <EmptyState
                size="medium"
                icon="az az-key"
                :title="copy.emptyTitle"
                :description="copy.emptyDescription"
              >
                <template #actions>
                  <Button
                    :label="copy.createToken"
                    icon="az az-plus"
                    variant="secondary"
                    size="small"
                    @click="openCreate"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <TokensTable
            key="card-2"
            v-else
            ref="tokensTableEl"
            :table-props="tableProps"
            :pagination-props="paginationProps"
            :loading="loading"
            :status-of="statusOf"
            :labels="labels"
            @action="onAction"
            @clear="clearFilters"
          />
        </section>
      </div>

      <CreateTokenDrawer
        v-model:open="createOpen"
        :submitting="submitting"
        :names="items.map((token) => token.name)"
        :format-date="formatDate"
        :days-from="daysFrom"
        :labels="labels"
        @create="(event, values) => emit('create', event, values)"
      />

      <TokenSecretDialog
        v-model:secret="secretModel"
        :labels="labels"
      />

      <ConfirmDialog
        v-model:open="revokeOpen"
        :title="copy.revokeTitle"
        :description="copy.revokeDescription(pending?.name ?? '')"
        :confirm-label="copy.revokeConfirm"
        size="small"
        @confirm="revoke"
      />

      <ConfirmDialog
        v-model:open="deleteOpen"
        :title="copy.deleteTitle"
        :description="copy.deleteDescription(pending?.name ?? '')"
        :confirm-label="copy.deleteConfirm"
        size="small"
        @confirm="remove"
      />
    </div>
  </ConfigProvider>
</template>
