<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { useCloseOnSuccess } from '../composables/use-close-on-success'
  import { useRevocationClock } from '../composables/use-revocation-clock'
  import { revocationStatus } from '../lib/revocation-status'
  import { sampleRevocationListDetail } from '../sample'
  import type {
    RevocationList,
    RevocationListDetail,
    RevocationListValues
  } from '../view-revocation-lists.vue'
  import DeleteRevocationListDialog from './delete-revocation-list-dialog.vue'
  import RevocationListDrawer from './revocation-list-drawer.vue'
  import RevocationListFacts from './revocation-list-facts.vue'
  import RevokedCertificatesTable from './revoked-certificates-table.vue'

  export interface RevocationListDetailProps {
    /** The list the page shows. Left out, the sample renders. */
    list?: RevocationListDetail
    /** The list is loading: the heading keeps its place and every value is a skeleton. */
    loading?: boolean
    /** Why the list could not load; a danger alert with Retry replaces the page body. */
    error?: string
    /** The time the status is computed against. Left out, the sample clock with the sample, the current time otherwise. */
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
    defaultPem: ''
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

  const record = computed<RevocationListDetail | null>(
    () => props.list ?? (props.loading || props.error ? null : sampleRevocationListDetail)
  )
  const clock = useRevocationClock(
    () => props.now,
    () => Boolean(props.list)
  )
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
        label: `This list expired on ${dateOnly(list.nextUpdate)}. Certificates ${list.issuer} revoked since then are still accepted. Replace it with the latest list.`
      }
    return {
      severity: 'warning' as const,
      label: `${list.issuer} publishes the next list on ${dateOnly(list.nextUpdate)}. Replace this one when it does, or it expires.`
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
        :title="record?.name ?? 'Revocation list'"
        :description="record ? `Issued by ${record.issuer}.` : ''"
      >
        <template #actions>
          <Button
            label="Download"
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!record"
            @click="(event: MouseEvent) => record && emit('download', event, record)"
          />
          <Button
            label="Replace list"
            icon="az az-upload"
            variant="primary"
            size="medium"
            :disabled="!record"
            @click="replaceOpen = true"
          />
        </template>
      </PageHeader>

      <section
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
      >
        <Alert
          v-if="error"
          severity="danger"
          :label="error"
          action-label="Retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <template v-else>
          <Alert
            v-if="notice"
            :severity="notice.severity"
            :label="notice.label"
            action-label="Replace list"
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
                label="Revocation list summary"
              />
            </template>
          </Card>

          <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
            <Subheader
              title="Revoked certificates"
              description="Client certificates that workloads using this list reject during mutual TLS."
            />
            <RevokedCertificatesTable
              :certificates="record?.revoked ?? []"
              :list-name="record?.name ?? 'revocation-list'"
              :loading="loading"
            />
          </section>

          <SettingsGroup
            label="Danger zone"
            hint="Actions that cannot be undone."
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    title="Delete this revocation list"
                    description="Workloads that use it stop rejecting the certificates it revokes."
                    variant="compact"
                  >
                    <Button
                      type="button"
                      label="Delete revocation list"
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
      @submit="(event, values) => emit('replace', event, values)"
    />
    <DeleteRevocationListDialog
      v-model:open="deleteOpen"
      :list="record"
      :deleting="deleting"
      :error="deleteError"
      @confirm="(event) => record && emit('delete', event, record)"
    />
  </div>
</template>
