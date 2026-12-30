<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PageHeader from '@aziontech/ui/page-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import Table from '@aziontech/ui/table'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, watch } from 'vue'

  import { statusLabelOf, typeLabelOf } from './view-network-lists.network-list-table'
  import { NETWORK_LISTS_COPY, type NetworkListsCopy } from './view-network-lists.network-lists-copy'
  import type { NetworkList } from './view-network-lists.vue'
  import DeleteNetworkListDialog from './view-network-lists-delete-network-list-dialog.vue'

  export interface NetworkListDetailProps {
    /** The list the page shows. Left out, with nothing loading or failed, the page says the list was not found. */
    list?: NetworkList
    /** The list is loading: the heading keeps its place and every value is a skeleton. */
    loading?: boolean
    /** Why the list could not load; a danger alert with Try again replaces the page body. */
    error?: string
    /** The delete request is in flight: the dialog stays open and Delete spins. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog. */
    deleteError?: string
    /** Address of the Events page filtered to this network list; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<NetworkListsCopy>
  }

  const props = withDefaults(defineProps<NetworkListDetailProps>(), {
    list: undefined,
    loading: false,
    error: '',
    deleting: false,
    deleteError: '',
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    delete: [event: Event, list: NetworkList]
    retry: [event: MouseEvent]
  }>()

  const deleteOpen = defineModel<boolean>('deleteOpen', { default: false })

  const { formatRelativeTime } = useLocale()
  const copy = computed<NetworkListsCopy>(() => ({ ...NETWORK_LISTS_COPY, ...props.labels }))

  const headingMenu = computed(() => [
    {
      value: 'events',
      label: copy.value.viewInEvents,
      icon: 'az az-real-time-events',
      href: props.eventsHref
    }
  ])

  watch(
    () => props.deleting,
    (now, before) => {
      if (before && !now && !props.deleteError) deleteOpen.value = false
    }
  )

  const record = computed<NetworkList | null>(() => props.list ?? null)
  const typeLabel = computed(() => (record.value ? typeLabelOf(copy.value, record.value.type) : ''))
  const description = computed(() =>
    record.value ? copy.value.detailDescription(typeLabel.value, record.value.entries.length) : ''
  )
  const modified = computed(() =>
    record.value
      ? copy.value.modifiedByline(
          formatRelativeTime(record.value.modifiedAt),
          record.value.modifiedBy
        )
      : ''
  )
</script>

<template>
  <div
    data-block="view/view-network-lists"
    class="layout-boundary flex min-w-0 flex-1 flex-col"
  >
    <div class="layout-column flex min-w-0 flex-1 flex-col">
      <div class="flex min-w-0 items-start gap-(--spacing-sm)">
        <PageHeader
          class="min-w-0 flex-1"
          :title="record?.name ?? copy.detailFallbackTitle"
          :description="description"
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

      <section
        class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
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
          class="flex-1"
          :padded="false"
        >
          <template #default>
            <EmptyState
              class="flex-1"
              size="medium"
              icon="az az-network-lists"
              :title="copy.notFoundTitle"
              :description="copy.notFoundDescription"
            />
          </template>
        </Card>
        <template v-else>
          <Card>
            <template #default>
              <KeyValueList
                :columns="2"
                :loading="loading"
                :aria-label="copy.summaryAriaLabel"
              >
                <KeyValueList.Item :label="copy.factType">{{ typeLabel }}</KeyValueList.Item>
                <KeyValueList.Item :label="copy.factStatus">
                  <StatusIndicator
                    :severity="record?.active ? 'success' : 'neutral'"
                    :label="statusLabelOf(copy, record?.active ?? false)"
                  />
                </KeyValueList.Item>
                <KeyValueList.Item :label="copy.factId">
                  <span class="text-body-code-sm">{{ record?.id }}</span>
                </KeyValueList.Item>
                <KeyValueList.Item :label="copy.factModified">{{ modified }}</KeyValueList.Item>
              </KeyValueList>
            </template>
          </Card>

          <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
            <Subheader
              :title="copy.entriesTitle"
              :description="copy.entriesDescription"
            />
            <Table
              bordered
              :loading="loading"
              :aria-label="copy.entriesTableLabel"
            >
              <Table.Header>
                <Table.Row>
                  <Table.HeadCell principal>{{ copy.entryColumn }}</Table.HeadCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                <Table.Row
                  v-for="entry in record?.entries ?? []"
                  :key="entry"
                >
                  <Table.Cell principal>
                    <span
                      dir="ltr"
                      class="text-body-code-sm text-(--text-default)"
                      >{{ entry }}</span
                    >
                  </Table.Cell>
                </Table.Row>
              </Table.Body>
            </Table>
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
                        :label="copy.deleteNetworkList"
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

    <DeleteNetworkListDialog
      v-model:open="deleteOpen"
      :list="record"
      :deleting="deleting"
      :error="deleteError"
      :labels="labels"
      @confirm="(event) => record && emit('delete', event, record)"
    />
  </div>
</template>
