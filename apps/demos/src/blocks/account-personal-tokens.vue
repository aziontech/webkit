<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { type TableColumn } from '@aziontech/ui/table'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, onMounted, ref, watch } from 'vue'

  import { tablePreferences } from '../lib/table-preferences'
  import { sampleNow, sampleTokens } from './account-personal-tokens.sample'
  import CreateTokenDrawer from './account-personal-tokens-create-token-drawer.vue'
  import TokenSecretDialog from './account-personal-tokens-token-secret-dialog.vue'
  import TokensControls from './account-personal-tokens-tokens-controls.vue'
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

  /** What Create Personal Token sends: the name, the description and the lifetime in days. */
  export interface PersonalTokensCreateValues {
    /** Trimmed name, unique in the list. */
    name: string
    /** Trimmed description, may be empty. */
    description: string
    /** Days until the token expires, rounded up. */
    expiresInDays: number
    /** The moment the token expires; send it as an ISO 8601 string. */
    expiresAt: Date
    /** The values picked in each scope field, keyed by the field id; empty without `scopeFields`. */
    scopes: Record<string, string[]>
  }

  /** One option of a scope field. */
  export interface PersonalTokensScopeOption {
    /** Stable value sent in `scopes`. */
    value: string
    /** What the option reads. */
    label: string
  }

  /** A field of the create drawer that narrows what the credential reaches, such as buckets or permissions. */
  export interface PersonalTokensScopeField {
    /** Key of its values in `scopes`. */
    id: string
    /** The field label. */
    label: string
    /** The choices, picked with a MultiSelect. */
    options: PersonalTokensScopeOption[]
    /** Shown while nothing is picked. */
    placeholder?: string
    /** One sentence under the field. */
    description?: string
    /** At least one value must be picked. */
    required?: boolean
  }

  /** The token the create request returned, shown once in the reveal dialog. */
  export interface PersonalTokensSecret {
    /** The token's name. */
    name: string
    /** The secret value. */
    secret: string
  }

  export interface PersonalTokensProps {
    /** The tokens to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    tokens?: PersonalTokensToken[]
    /** A request is in flight: with no tokens it is the first load, with tokens a refresh. */
    loading?: boolean
    /** Why the tokens could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
    /** The create request is in flight; the drawer's fields lock and its submit spins. */
    creating?: boolean
    /** Why the create request failed; a danger alert in the drawer, which stays open with the entries kept. */
    createError?: string
    /** Scope fields the create drawer adds under a Scope group, for a credential limited to some resources. */
    scopeFields?: PersonalTokensScopeField[]
    /** Offers Revoke on a live row; false for a credential that can only be deleted. */
    revocable?: boolean
    /** The moment statuses, the expiry hint and the relative times count from. Left out, the sample clock with the sample, and the real time (read on mount) with your tokens. */
    now?: Date
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
  }

  const props = withDefaults(defineProps<PersonalTokensProps>(), {
    tokens: undefined,
    loading: false,
    error: '',
    creating: false,
    createError: '',
    scopeFields: () => [],
    revocable: true,
    now: undefined,
    defaultText: ''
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

  const DAY = 86_400_000
  const usesSample = computed(() => !props.tokens && !props.loading && !props.error)
  const mountedAt = ref(0)
  onMounted(() => {
    mountedAt.value = Date.now()
  })
  const referenceTime = computed(
    () => props.now?.getTime() ?? (usesSample.value ? sampleNow.getTime() : mountedAt.value)
  )
  const clock = computed(() => props.now ?? (usesSample.value ? sampleNow : undefined))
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
    if (token.revoked) return { label: 'Revoked', severity: 'neutral' }
    const left = Math.ceil((token.expiresAt.getTime() - referenceTime.value) / DAY)
    if (left <= 0) return { label: 'Expired', severity: 'danger' }
    if (left <= 7)
      return { label: `Expires in ${left} ${left === 1 ? 'day' : 'days'}`, severity: 'warning' }
    return { label: 'Active', severity: 'success' }
  }

  const rows = computed<PersonalTokensRow[]>(() =>
    items.value.map((token) => ({
      ...token,
      status: statusOf(token).label,
      expires: formatDate(token.expiresAt)
    }))
  )

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'description', header: 'Description', grow: 2, minWidth: 200 },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 160, narrow: false },
    { accessorKey: 'expires', header: 'Expires', minWidth: 130 },
    { accessorKey: 'lastUsedAt', header: 'Last used', minWidth: 140 },
    { accessorKey: 'createdAt', header: 'Created', sortable: true, minWidth: 160 },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
    {
      key: 'status',
      label: 'Status',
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
    preferences: tablePreferences('personal-tokens')
  })

  const tokensTableEl = ref<InstanceType<typeof TokensTable> | null>(null)
  const exportCsv = () => tokensTableEl.value?.exportCsv()

  const loadFailed = computed(() => Boolean(props.error))
  const empty = computed<boolean>(() => !props.loading && status.value === 'no-match')
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view tokens",
          description: 'Ask an account owner for access to personal tokens.'
        }
      : {
          icon: 'az az-search',
          title: 'Account not found',
          description: 'This account no longer exists or you followed an old link.'
        }
  )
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
    :now="clock"
    class="flex flex-1 flex-col"
  >
    <div class="layout-boundary flex flex-1 flex-col">
      <div class="layout-column flex flex-1 flex-col">
        <PageHeader
          title="Personal tokens"
          description="Tokens let scripts and tools call the API as you. Each one is shown only once, right after you create it."
        >
          <template #actions>
            <Button
              label="Documentation"
              aria-label="Documentation (opens in a new tab)"
              icon="az az-book"
              variant="outline"
              size="medium"
              href="https://example.com/docs/personal-tokens"
              target="_blank"
            />
            <Button
              label="Create personal token"
              icon="az az-plus"
              variant="primary"
              size="medium"
              @click="openCreate"
            />
          </template>
        </PageHeader>

        <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <TokensControls
            v-if="!loadFailed && (loading || status !== 'empty')"
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            :loading="refreshing"
            :export-disabled="!matchingItems.length"
            @refresh="(event) => emit('refresh', event)"
            @export="exportCsv"
          />

          <Alert
            v-if="loadFailed && errorKind === 'generic'"
            severity="danger"
          >
            {{ errorMessage }}
            <template #actions>
              <Button
                label="Retry"
                variant="secondary"
                size="small"
                @click="emit('retry', $event)"
              />
            </template>
          </Alert>
          <Card
            key="blocked"
            v-else-if="loadFailed"
            :padded="false"
            data-testid="account-personal-tokens__blocked"
            :data-type="errorKind"
          >
            <EmptyState
              size="medium"
              :icon="errorState.icon"
              :title="errorState.title"
              :description="errorState.description"
            />
          </Card>

          <Card
            key="card-1"
            v-else-if="!loading && status === 'empty'"
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <EmptyState
                size="medium"
                class="flex-1"
                icon="az az-key"
                title="No personal tokens yet"
                description="Create a token to call the API from a script, a CI job or the CLI."
              >
                <template #actions>
                  <Button
                    label="Create personal token"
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
            :data-empty="empty || undefined"
            class="data-[empty]:flex-1"
            :table-props="tableProps"
            :pagination-props="paginationProps"
            :loading="loading"
            :status-of="statusOf"
            :revocable="revocable"
            @action="onAction"
            @clear="clearFilters"
          />
        </section>
      </div>

      <CreateTokenDrawer
        v-model:open="createOpen"
        :submitting="submitting"
        :error="createError"
        :scope-fields="scopeFields"
        :names="items.map((token) => token.name)"
        :format-date="formatDate"
        :days-from="daysFrom"
        @create="(event, values) => emit('create', event, values)"
      />

      <TokenSecretDialog v-model:secret="secretModel" />

      <ConfirmDialog
        v-model:open="revokeOpen"
        title="Revoke token"
        :description="`Scripts and tools that use “${pending?.name ?? ''}” stop working right away. You cannot undo this.`"
        confirm-label="Revoke token"
        size="small"
        @confirm="revoke"
      />

      <ConfirmDialog
        v-model:open="deleteOpen"
        title="Delete token"
        :description="`“${pending?.name ?? ''}” no longer works; deleting removes it from this list.`"
        confirm-label="Delete token"
        size="small"
        @confirm="remove"
      />
    </div>
  </ConfigProvider>
</template>
