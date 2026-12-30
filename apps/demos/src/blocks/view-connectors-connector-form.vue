<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, watch } from 'vue'

  import {
    blankConnector,
    cloneConnector,
    connectorErrors,
    connectorLabel
  } from './view-connectors.connector-resource'
  import { CONNECTORS_COPY, type ConnectorsCopy } from './view-connectors.connectors-copy'
  import type { ViewConnectorsType } from './view-connectors.vue'
  import ConnectorConnectionGroup from './view-connectors-connector-connection-group.vue'
  import ConnectorGeneralGroup from './view-connectors-connector-general-group.vue'
  import ConnectorOriginGroup from './view-connectors-connector-origin-group.vue'

  /** Which address takes the traffic: primaries share it, a backup takes over when they all fail. */
  export type ViewConnectorsRole = 'primary' | 'backup'

  /** How a request reaches an HTTP origin. */
  export type ViewConnectorsTransport = 'preserve' | 'force_https' | 'force_http'

  /** How the load balancer picks the next address. */
  export type ViewConnectorsBalanceMethod = 'round_robin' | 'least_connections' | 'ip_hash'

  /** One origin address of an HTTP connector. */
  export interface ViewConnectorsAddress {
    /** Hostname or IP address. */
    address: string
    /** TCP port, from 1 to 65535. */
    port: number | null
    /** Primary or backup. */
    role: ViewConnectorsRole
    /** Share of the traffic among the primaries, from 1 to 10. */
    weight: number | null
  }

  /** Everything the create and settings form edits. */
  export interface ViewConnectorsFormValues {
    /** Unique name. */
    name: string
    /** What the connector sends requests to. */
    type: ViewConnectorsType
    /** Whether applications can route to it. */
    active: boolean
    /** The origin addresses of an HTTP connector. */
    addresses: ViewConnectorsAddress[]
    /** The bucket of an Object Storage connector. */
    bucket: string
    /** The folder inside the bucket. */
    prefix: string
    /** The hostname of a Live Ingest connector. */
    endpoint: string
    /** Spread requests across the primary addresses. */
    loadBalancer: boolean
    /** How the next address is picked. */
    balanceMethod: ViewConnectorsBalanceMethod
    /** Other addresses a failed request tries. */
    maxRetries: number
    /** How a request reaches the origin. */
    transport: ViewConnectorsTransport
    /** The Host header the origin receives; empty sends the visitor's. */
    hostHeader: string
    /** Added before every request path. */
    pathPrefix: string
    /** Seconds to wait for the connection. */
    connectionTimeout: number | null
    /** Seconds to wait for the answer. */
    readTimeout: number | null
    /** Follow a redirect from the origin. */
    followRedirects: boolean
  }

  export interface ViewConnectorsFormProps {
    /** Create a connector, or edit the one in `connector`. */
    mode?: 'create' | 'edit'
    /** The saved connector in edit mode, the starting values in create mode. Left out, a blank form shows, with no name in the title in edit mode. */
    connector?: ViewConnectorsFormValues
    /** The ID of the connector being edited, shown beside its title; left out, no ID shows. */
    connectorId?: string
    /** The buckets of the account, offered for an Object Storage connector. */
    buckets?: string[]
    /** The connector is loading: the page shows its skeleton. */
    loading?: boolean
    /** Why the connector could not load: a danger alert with Try again replaces the form. */
    error?: string
    /** The save is in flight: the fields lock and the primary action spins. */
    saving?: boolean
    /** Why the last save failed, shown under the title with Try again; the values stay. */
    saveError?: string
    /** Address of the Events page filtered to this connector; left out, View in Events is hidden. */
    eventsHref?: string
    /** Replaces any string of the form's copy, key by key. */
    labels?: Partial<ConnectorsCopy>
  }

  const props = withDefaults(defineProps<ViewConnectorsFormProps>(), {
    mode: 'edit',
    connector: undefined,
    connectorId: '',
    eventsHref: undefined,
    buckets: () => [],
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: ViewConnectorsFormValues]
    cancel: [event: Event]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<ConnectorsCopy>(() => ({ ...CONNECTORS_COPY, ...props.labels }))

  const headingMenu = computed(() => [
    {
      value: 'events',
      label: copy.value.viewInEvents,
      icon: 'az az-real-time-events',
      href: props.eventsHref
    }
  ])
  const creating = computed(() => props.mode === 'create')
  const unread = computed(() => !creating.value && !props.connector)
  const seed = () => cloneConnector(props.connector ?? blankConnector())

  const form = ref<ViewConnectorsFormValues>(seed())
  const submitted = ref(false)
  const connectionOpen = ref(false)
  const formEl = ref<HTMLFormElement | null>(null)

  const errors = computed(() => (submitted.value ? connectorErrors(form.value, copy.value) : {}))
  const title = computed(() => {
    if (creating.value) return copy.value.createConnector
    return props.connector?.name || copy.value.nounSingular
  })
  const description = computed(() => {
    if (creating.value) return copy.value.createDescription
    if (unread.value) return ''
    return copy.value.typeDescription(connectorLabel(copy.value, 'type', form.value.type))
  })

  const guard = useLeaveGuard(() => form.value, { enabled: () => !props.saving })

  watch(
    () => props.connector,
    () => {
      form.value = seed()
      submitted.value = false
      guard.commit(cloneConnector(form.value))
    }
  )

  const leave = async (event: Event) => {
    if (await guard.confirmLeave()) emit('cancel', event)
  }

  useEscapeToCancel((event) => void leave(event), {
    enabled: () => creating.value && !props.saving
  })

  const submit = async (event: Event) => {
    if (props.saving) return
    submitted.value = true
    const found = connectorErrors(form.value, copy.value)
    if (Object.keys(found).length) {
      if (found.pathPrefix || found.connectionTimeout || found.readTimeout)
        connectionOpen.value = true
      await focusFirstInvalid(formEl.value)
      return
    }
    emit('submit', event, cloneConnector(form.value))
  }

  const discard = () => {
    form.value = cloneConnector(guard.discard())
    submitted.value = false
  }
</script>

<template>
  <form
    ref="formEl"
    data-block="view/view-connectors"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
    :aria-label="title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col">
      <div class="flex min-w-0 items-start gap-(--spacing-sm)">
        <PageHeader
          class="min-w-0 flex-1"
          :title="title"
          :description="description"
          size="small"
        >
          <template
            v-if="!creating && !unread && !loading && !error"
            #meta
          >
            <StatusIndicator
              :label="connectorLabel(copy, 'status', form.active ? 'active' : 'inactive')"
              :severity="form.active ? 'success' : 'neutral'"
            />
            <span
              v-if="connectorId"
              class="text-body-sm text-(--text-muted)"
              >{{ copy.idLabel(connectorId) }}</span
            >
          </template>
        </PageHeader>
        <DropdownMenu
          v-if="eventsHref && !creating && !unread && !loading && !error"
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
      <div
        v-if="loading"
        class="layout-section-start flex flex-col gap-(--layout-group-gap)"
        role="status"
        aria-busy="true"
        :aria-label="copy.loadingConnector"
      >
        <Skeleton
          v-for="band in 3"
          :key="band"
          height="8rem"
        />
      </div>
      <div
        v-else-if="error"
        class="layout-section-start"
      >
        <Alert
          severity="danger"
          :label="error"
          :action-label="copy.retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
      </div>
      <template v-else>
        <div
          v-if="saveError"
          class="layout-section-start"
        >
          <Alert
            severity="danger"
            :title="creating ? copy.notCreatedTitle : copy.notSavedTitle"
            :label="saveError"
            :action-label="copy.retry"
            @action="submit"
          />
        </div>
        <fieldset
          :disabled="saving"
          class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0"
        >
          <legend class="sr-only">{{ title }}</legend>
          <ConnectorGeneralGroup
            v-model:values="form"
            :labels="labels"
            :errors="errors"
            :lock-type="!creating"
          />
          <ConnectorOriginGroup
            v-model:values="form"
            :labels="labels"
            :errors="errors"
            :show-address-errors="submitted"
            :buckets="buckets"
          />
          <ConnectorConnectionGroup
            v-model:values="form"
            :labels="labels"
            v-model:open="connectionOpen"
            :errors="errors"
          />
        </fieldset>
      </template>
    </div>
    <SaveBar
      key="create"
      v-if="creating"
      variant="centered"
    >
      <template #actions>
        <Button
          type="button"
          :label="copy.cancel"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="leave"
        />
        <Button
          type="submit"
          variant="primary"
          size="medium"
          :loading="saving"
          :disabled="loading || !!error"
          :label="copy.createConnector"
        />
      </template>
    </SaveBar>
    <SaveBar
      key="edit"
      v-else-if="guard.isDirty.value || saving"
      shortcut="meta+s"
      @save="submit"
    >
      <span>{{ saving ? copy.savingChanges : copy.unsavedChanges }}</span>
      <template #actions>
        <Button
          type="button"
          :label="copy.discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="discard"
        />
        <Button
          type="submit"
          variant="primary"
          size="medium"
          :loading="saving"
        >
          {{ copy.save }}
          <Kbd
            meta
            size="small"
            aria-hidden="true"
            >S</Kbd
          >
        </Button>
      </template>
    </SaveBar>
    <ConfirmDialog
      v-bind="guard.dialogProps.value"
      data-testid="unsaved-changes-dialog"
    >
      <template #actions>
        <Button
          :label="guard.labels.value.keepEditing"
          variant="ghost"
          size="medium"
          data-autofocus
          @click="guard.keepEditing"
        />
        <Button
          :label="guard.labels.value.discard"
          variant="danger"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </form>
</template>
