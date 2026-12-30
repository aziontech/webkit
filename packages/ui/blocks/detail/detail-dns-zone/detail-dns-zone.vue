<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { DropdownMenuItemValue, TableColumn } from '@aziontech/ui/data-table'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tabs from '@aziontech/ui/tabs'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { computed, reactive, ref, useId, watch } from 'vue'

  import { DNS_ZONE_COPY, type DnsZoneCopy } from './dns-zone-copy'
  import { dnsZonePolicyTypes } from './dns-zone-policy'
  import DnsZoneRecordsTab from './parts/dns-zone-records-tab.vue'
  import DnsZoneSettingsTab from './parts/dns-zone-settings-tab.vue'

  /** A tab of the zone page. */
  export type DnsZoneDetailTab = 'main-settings' | 'records'

  /** The DNSSEC values the user copies into the domain provider. */
  export interface DnsZoneDetailDnssecKey {
    /** Identifier of the key that signs the zone. */
    keyTag: string
    /** The signing algorithm, with its number. */
    algorithm: string
    /** The digest hash function, with its number. */
    digestType: string
    /** The digest of the public key. */
    digest: string
  }

  /** The editable zone settings, and the values a save sends. */
  export interface DnsZoneDetailSettings {
    /** The zone name. */
    name: string
    /** The domain the zone hosts. */
    domain: string
    /** Whether DNSSEC signs the zone. */
    dnssec: boolean
    /** Whether the zone answers authoritative queries. */
    active: boolean
  }

  /** The zone the page shows. */
  export interface DnsZoneDetailZone extends DnsZoneDetailSettings {
    /** The nameservers the user sets in the domain provider. */
    nameservers: string[]
    /** The DNSSEC key values, shown while DNSSEC is on. */
    dnssecKey: DnsZoneDetailDnssecKey
  }

  /** A record of the zone. */
  export interface DnsZoneDetailRecord {
    /** The record ID. */
    id: string
    /** The record name, relative to the zone. */
    name: string
    /** The record type, such as A or CNAME. */
    type: string
    /** What the record answers with. */
    value: string
    /** Time to live, in seconds. */
    ttl: number
    /** The policy option value, simple or weighted. */
    policy: string
    /** The weight, blank when it does not apply. */
    weight: number | null
    /** What the record is for. */
    description: string
  }

  export type DnsZoneDetailLabels = Partial<DnsZoneCopy>

  export interface DnsZoneDetailProps {
    /** The zone; the settings form opens on it and Discard returns to it. Left out with no `loading` or `error`, the page says Zone not found. */
    zone?: DnsZoneDetailZone
    /** The zone records. Left out or empty, the table says the zone has none. */
    records?: DnsZoneDetailRecord[]
    /** The records request is in flight: Refresh spins and the table shows its loading state. */
    loading?: boolean
    /** Why the records failed to load, shown in a danger alert with Try again in place of the table. */
    error?: string
    /** The save is in flight: the form locks and Save spins. */
    saving?: boolean
    /** Shows Import zone file in the Records heading. */
    importable?: boolean
    /** Why Add record is unavailable; set, Add record stays focusable, disabled, with this text as its reason. */
    createDisabledReason?: string
    /** Why editing a record is unavailable; set, the row menu Edit is disabled with this text as its reason. */
    editDisabledReason?: string
    /** Address of the Events page filtered to this zone; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DnsZoneDetailLabels
  }

  const props = withDefaults(defineProps<DnsZoneDetailProps>(), {
    zone: undefined,
    records: () => [],
    loading: false,
    error: '',
    saving: false,
    importable: false,
    createDisabledReason: '',
    editDisabledReason: '',
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: DnsZoneDetailSettings]
    discard: [event: MouseEvent]
    create: [event: MouseEvent]
    import: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; record: DnsZoneDetailRecord }
    ]
  }>()

  const activeTab = defineModel<DnsZoneDetailTab>('tab', { default: 'main-settings' })

  const copy = computed<DnsZoneCopy>(() => ({ ...DNS_ZONE_COPY, ...props.labels }))

  const headingMenu = computed(() => [
    {
      value: 'events',
      label: copy.value.viewInEvents,
      icon: 'az az-real-time-events',
      href: props.eventsHref
    }
  ])

  const EMPTY_ZONE: DnsZoneDetailZone = {
    name: '',
    domain: '',
    dnssec: false,
    active: false,
    nameservers: [],
    dnssecKey: { keyTag: '', algorithm: '', digestType: '', digest: '' }
  }
  const zone = computed<DnsZoneDetailZone>(() => props.zone ?? EMPTY_ZONE)
  const missing = computed(() => !props.zone && !props.loading && !props.error)
  const records = computed<DnsZoneDetailRecord[]>(() => props.records)

  const tabs = computed<{ value: DnsZoneDetailTab; label: string }[]>(() => [
    { value: 'main-settings', label: copy.value.tabMainSettings },
    { value: 'records', label: copy.value.tabRecords }
  ])
  const { enterFrom } = useEnterFrom(() => tabs.value.map((tab) => tab.value), activeTab)

  const settingsOf = (source: DnsZoneDetailZone): DnsZoneDetailSettings => ({
    name: source.name,
    domain: source.domain,
    dnssec: source.dnssec,
    active: source.active
  })

  const errors = reactive({ name: '', domain: '' })
  const settings = reactive<DnsZoneDetailSettings>(settingsOf(zone.value))
  const saving = computed(() => props.saving)
  const baseline = ref(JSON.stringify(settings))
  const dirty = computed(() => JSON.stringify(settings) !== baseline.value)
  const nameMessageId = useId()
  const domainMessageId = useId()
  const nameserverMessageId = useId()

  watch(
    () => JSON.stringify(settingsOf(zone.value)),
    (next) => {
      Object.assign(settings, JSON.parse(next) as DnsZoneDetailSettings)
      baseline.value = next
    }
  )

  const validate = () => {
    errors.name = settings.name.trim() ? '' : copy.value.required
    errors.domain = settings.domain.trim() ? '' : copy.value.required
    return !errors.name && !errors.domain
  }

  const save = (event: Event) => {
    if (saving.value || !validate()) return
    emit('submit', event, { ...settings })
  }
  const onSaveShortcut = (event: KeyboardEvent) => {
    if (!dirty.value || saving.value) return
    save(event)
  }

  const discard = (event: MouseEvent) => {
    Object.assign(settings, JSON.parse(baseline.value) as DnsZoneDetailSettings)
    errors.name = ''
    errors.domain = ''
    emit('discard', event)
  }

  const columns = computed<TableColumn[]>(() => {
    const c = copy.value
    return [
      {
        accessorKey: 'name',
        header: c.columnName,
        sortable: true,
        principal: true,
        hideable: false
      },
      { accessorKey: 'id', header: c.columnId, sortable: true, minWidth: 80 },
      { accessorKey: 'type', header: c.columnType, sortable: true, minWidth: 104 },
      { accessorKey: 'value', header: c.columnValue, grow: 2 },
      { accessorKey: 'ttl', header: c.columnTtl, sortable: true, minWidth: 80 },
      { accessorKey: 'policy', header: c.columnPolicy, minWidth: 80 },
      { accessorKey: 'weight', header: c.columnWeight, minWidth: 80 },
      { accessorKey: 'description', header: c.columnDescription, grow: 2 },
      { id: 'actions', type: 'action', hideable: false }
    ]
  })

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.columnName },
    {
      key: 'type',
      label: copy.value.columnType,
      options: ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'].map((value) => ({ value }))
    },
    { key: 'policy', label: copy.value.columnPolicy, options: dnsZonePolicyTypes(copy.value) },
    { key: 'value', label: copy.value.columnValue }
  ])

  const collection = useCollection({
    items: records,
    columns,
    filtering: { fields: ['name', 'id', 'type', 'value', 'description'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'dns-records-table',
      defaults: { columns: [{ id: 'id', visible: false }] }
    }
  })

  const blocked = computed(() => (props.loading && !records.value.length) || props.error !== '')
</script>

<template>
  <div
    data-block="detail/detail-dns-zone"
    class="flex min-h-0 flex-1 flex-col"
  >
    <h1 class="sr-only">{{ zone.name || copy.zoneFallback }}</h1>
    <div
      v-if="missing"
      class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col"
    >
      <EmptyState
        bordered
        class="flex-1"
        icon="az az-edge-dns"
        :title="copy.notFoundTitle"
        :description="copy.notFoundDescription"
      />
    </div>
    <div
      v-else
      class="sticky top-0 z-10 bg-(--bg-canvas)"
    >
      <PageTabs v-model="activeTab">
        <Tabs.Trigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
        />
        <template
          v-if="eventsHref"
          #actions
        >
          <DropdownMenu
            :items="headingMenu"
            side="bottom"
            align="end"
          >
            <DropdownMenu.Trigger>
              <Tooltip :content="copy.pageActions">
                <IconButton
                  icon="az az-ellipsis"
                  variant="outline"
                  size="medium"
                  :aria-label="copy.pageActions"
                />
              </Tooltip>
            </DropdownMenu.Trigger>
          </DropdownMenu>
        </template>
      </PageTabs>
    </div>

    <Transition
      v-if="!missing"
      mode="out-in"
      enter-active-class="
        data-[enter-from=end]:animate-content-enter-from-end
        data-[enter-from=start]:animate-content-enter-from-start
        not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
      "
    >
      <section
        v-if="activeTab === 'main-settings' && !props.zone"
        :data-enter-from="enterFrom ?? undefined"
        class="layout-column-form layout-boundary flex min-w-0 flex-col"
        :aria-busy="loading"
      >
        <div class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <template v-else>
            <Skeleton
              v-for="band in 4"
              :key="band"
              height="9rem"
            />
          </template>
        </div>
      </section>

      <DnsZoneSettingsTab
        v-else-if="activeTab === 'main-settings'"
        :data-enter-from="enterFrom ?? undefined"
        :settings="settings"
        :errors="errors"
        :zone="zone"
        :saving="saving"
        :dirty="dirty"
        :name-message-id="nameMessageId"
        :domain-message-id="domainMessageId"
        :nameserver-message-id="nameserverMessageId"
        :labels="labels"
        @save="save"
        @shortcut="onSaveShortcut"
        @discard="discard"
      />

      <DnsZoneRecordsTab
        v-else
        :data-enter-from="enterFrom ?? undefined"
        :zone="zone"
        :collection="collection"
        :loading="loading"
        :error="error"
        :importable="importable"
        :blocked="blocked"
        :create-disabled-reason="createDisabledReason"
        :edit-disabled-reason="editDisabledReason"
        :labels="labels"
        @create="(event: MouseEvent) => emit('create', event)"
        @import="(event: MouseEvent) => emit('import', event)"
        @refresh="(event: MouseEvent) => emit('refresh', event)"
        @retry="(event: MouseEvent) => emit('retry', event)"
        @row-action="
          (event: Event, payload: { value: DropdownMenuItemValue; record: DnsZoneDetailRecord }) =>
            emit('row-action', event, payload)
        "
      />
    </Transition>
  </div>
</template>
