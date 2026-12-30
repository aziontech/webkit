<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { REVOCATION_LISTS_COPY, type RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
  import { revocationStatus } from './view-revocation-lists.revocation-status'
  import { useCloseOnSuccess } from './view-revocation-lists.use-close-on-success'
  import { useRevocationClock } from './view-revocation-lists.use-revocation-clock'
  import type {
    RevocationList,
    RevocationListDetail,
    RevocationListValues
  } from './view-revocation-lists.vue'
  import DeleteRevocationListDialog from './view-revocation-lists-delete-revocation-list-dialog.vue'
  import RevocationListDrawer from './view-revocation-lists-revocation-list-drawer.vue'
  import RevocationListFacts from './view-revocation-lists-revocation-list-facts.vue'
  import RevokedCertificatesTable from './view-revocation-lists-revoked-certificates-table.vue'

  export interface RevocationListDetailProps {
    /** The list the page shows. Left out, with nothing loading or failed, the page says the list was not found. */
    list?: RevocationListDetail
    /** The list is loading: the heading keeps its place and every value is a skeleton. */
    loading?: boolean
    /** Why the list could not load; a danger alert with Try again replaces the page body. */
    error?: string
    /** The time the status is computed against. Left out, the current time. */
    now?: Date
    /** The replace request is in flight. */
    saving?: boolean
    /** Why the replace failed, shown in the drawer. */
    saveError?: string
    /** The delete request is in flight. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog. */
    deleteError?: string
    /** The list pasted when the replace drawer opens, for a preview. */
    defaultPem?: string
    /** Address of the Events page filtered to this revocation list; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RevocationListsCopy>
  }

  const props = withDefaults(defineProps<RevocationListDetailProps>(), {
    list: undefined,
    loading: false,
    error: '',
    now: undefined,
    saving: false,
    saveError: '',
    deleting: false,
    deleteError: '',
    defaultPem: '',
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    replace: [event: Event, values: RevocationListValues]
    delete: [event: Event, list: RevocationList]
    download: [event: MouseEvent, list: RevocationList]
    retry: [event: MouseEvent]
  }>()

  const replaceOpen = defineModel<boolean>('replaceOpen', { default: false })
  const deleteOpen = defineModel<boolean>('deleteOpen', { default: false })

  const { formatDate } = useLocale()
  const copy = computed<RevocationListsCopy>(() => ({ ...REVOCATION_LISTS_COPY, ...props.labels }))

  const headingMenu = computed(() => [
    {
      value: 'events',
      label: copy.value.viewInEvents,
      icon: 'az az-real-time-events',
      href: props.eventsHref
    }
  ])

  useCloseOnSuccess(
    replaceOpen,
    () => props.saving,
    () => props.saveError
  )
  useCloseOnSuccess(
    deleteOpen,
    () => props.deleting,
    () => props.deleteError
  )

  const record = computed<RevocationListDetail | null>(() => props.list ?? null)
  const clock = useRevocationClock(() => props.now)
  const status = computed(() =>
    record.value ? revocationStatus(record.value.nextUpdate, clock.value) : 'Current'
  )
  const dateOnly = (date: Date) => formatDate(date, { dateStyle: 'medium', timeZone: 'UTC' })
  const notice = computed(() => {
    const list = record.value
    if (!list?.nextUpdate || status.value === 'Current') return null
    if (status.value === 'Expired')
      return {
        severity: 'danger' as const,
        label: copy.value.expiredNotice(dateOnly(list.nextUpdate), list.issuer)
      }
    return {
      severity: 'warning' as const,
      label: copy.value.expiringNotice(list.issuer, dateOnly(list.nextUpdate))
    }
  })
</script>

<template>
  <div
    data-block="view/view-revocation-lists"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        :title="record?.name ?? copy.detailFallbackTitle"
        :description="record ? copy.issuedBy(record.issuer) : ''"
      >
        <template #actions>
          <Button
            :label="copy.download"
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!record"
            @click="(event: MouseEvent) => record && emit('download', event, record)"
          />
          <div class="flex min-w-0 items-center gap-(--spacing-sm)">
            <Button
              class="min-w-0 flex-1"
              :label="copy.replaceList"
              icon="az az-upload"
              variant="primary"
              size="medium"
              :disabled="!record"
              @click="replaceOpen = true"
            />
            <DropdownMenu
              v-if="eventsHref && record"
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
          </div>
        </template>
      </PageHeader>

      <section
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
      >
        <Alert
          v-if="error"
          severity="danger"
          :label="error"
          :action-label="copy.retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <Card
          v-else-if="!record && !loading"
          :padded="false"
        >
          <template #default>
            <EmptyState
              size="medium"
              icon="az az-shield-check"
              :title="copy.notFoundTitle"
              :description="copy.notFoundDescription"
            />
          </template>
        </Card>
        <template v-else>
          <Alert
            v-if="notice"
            :severity="notice.severity"
            :label="notice.label"
            :action-label="copy.replaceList"
            @action="replaceOpen = true"
          />
          <Card>
            <template #default>
              <RevocationListFacts
                :issuer="record?.issuer ?? ''"
                :last-update="record?.lastUpdate ?? new Date(clock)"
                :next-update="record?.nextUpdate ?? null"
                :revoked-count="record?.revokedCount ?? 0"
                :number="record?.number ?? ''"
                :used-by="record?.usedBy ?? []"
                :now="clock"
                :columns="3"
                :loading="loading"
                :label="copy.summaryAriaLabel"
                :labels="labels"
              />
            </template>
          </Card>

          <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
            <Subheader
              :title="copy.revokedCertificates"
              :description="copy.revokedDescription"
            />
            <ConfigProvider :now="now">
              <RevokedCertificatesTable
                :certificates="record?.revoked ?? []"
                :list-name="record?.name ?? 'revocation-list'"
                :loading="loading"
                :labels="labels"
              />
            </ConfigProvider>
          </div>

          <div>
            <SettingsGroup
              :label="copy.dangerZone"
              :hint="copy.dangerZoneHint"
            >
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      :title="copy.deleteRowTitle"
                      :description="copy.deleteRowDescription"
                      variant="compact"
                      stackable
                    >
                      <Button
                        type="button"
                        :label="copy.deleteRevocationList"
                        variant="danger"
                        size="medium"
                        icon="az az-trash"
                        :disabled="!record"
                        @click="deleteOpen = true"
                      />
                    </SettingsRow>
                  </Item.List>
                </template>
              </Card>
            </SettingsGroup>
          </div>
        </template>
      </section>
    </div>

    <RevocationListDrawer
      v-model:open="replaceOpen"
      :replacing="record"
      :loading="saving"
      :error="saveError"
      :now="clock"
      :default-pem="defaultPem"
      :labels="labels"
      @submit="(event, values) => emit('replace', event, values)"
    />
    <DeleteRevocationListDialog
      v-model:open="deleteOpen"
      :list="record"
      :deleting="deleting"
      :error="deleteError"
      :labels="labels"
      @confirm="(event) => record && emit('delete', event, record)"
    />
  </div>
</template>
