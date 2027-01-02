<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import PageHeader from '@aziontech/ui/page-header'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { protocolCipherSuites, protocolPorts, protocolTlsVersions } from './edit-resource.resource-options'
  import {
    NO_PROTOCOLS,
    type ProtocolsCertificateUpload,
    type ProtocolSettingsRecord,
    type ProtocolsTrustedCa,
    provideProtocolsSettings
  } from './edit-resource.use-protocols-settings'
  import ProtocolsMtlsGroup from './edit-resource-protocols-mtls-group.vue'
  import ProtocolsUploadDrawer from './edit-resource-protocols-upload-drawer.vue'
  import SettingsNoRecord from './edit-resource-settings-no-record.vue'
  import SettingsSaveBar from './edit-resource-settings-save-bar.vue'

  type LabeledOption = SelectOptionItem<string | number>

  export interface ProtocolsPageProps {
    /** The saved protocol settings the form opens on. Left out, an empty state takes the form's place. */
    record?: ProtocolSettingsRecord
    /** The trusted CA certificates of the account the picker lists. Left out, it offers only Upload certificate. */
    trustedCas?: ProtocolsTrustedCa[]
    /** The certificate revocation lists of the account; left out, the picker is empty. */
    revocationLists?: SelectOptionItem[]
    /** The save and deploy is in flight: the fields turn read-only and Save spins. */
    loading?: boolean
    /** Why the save failed; the edits are kept for a retry. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProtocolsPageProps>(), {
    record: undefined,
    trustedCas: () => [],
    revocationLists: () => [],
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Valid protocol settings to save and deploy. */
    submit: [event: Event, values: ProtocolSettingsRecord]
    /** A certificate to store in the account; it stays listed by its name until `trustedCas` holds it. */
    'upload-certificate': [event: Event, certificate: ProtocolsCertificateUpload]
  }>()

  const labelOf = (options: LabeledOption[]) => (value: string | number) =>
    options.find((option) => option.value === value)?.label ?? String(value)
  const portsLabel = (values: unknown[] | undefined) => (values ?? []).join(', ')

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const ports = computed(() => protocolPorts(copy.value))
  const tlsVersions = computed(() => protocolTlsVersions(copy.value))
  const cipherSuites = computed(() => protocolCipherSuites(copy.value))

  const {
    form,
    saving,
    dirty,
    errors,
    clear,
    save,
    discard,
    setHttps,
    setHttp3,
    trustedCas: listedCas,
    addCa,
    leave
  } = provideProtocolsSettings(
    () => copy.value,
    {
      record: () => props.record ?? NO_PROTOCOLS,
      loading: () => props.loading,
      error: () => props.error,
      submit: (event, values) => emit('submit', event, values)
    },
    () => props.trustedCas
  )

  const uploadOpen = ref(false)
  const takenNames = computed(() => listedCas.value.flatMap(({ label, value }) => [label, value]))
  const onUpload = (event: Event, certificate: ProtocolsCertificateUpload) => {
    addCa(certificate.name)
    emit('upload-certificate', event, certificate)
  }
</script>

<template>
  <div
    data-block="edit/edit-resource"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
  >
    <SettingsNoRecord
      v-if="!record"
      :labels="labels"
    />
    <form
      v-else
      class="flex min-h-0 min-w-0 flex-1 flex-col"
      :aria-label="copy.protocolsFormLabel"
      novalidate
      @submit.prevent="save"
    >
      <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col">
        <PageHeader
          :title="copy.protocolsTitle"
          :description="copy.protocolsDescription"
          size="small"
        />

        <fieldset class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0">
          <legend class="sr-only">{{ copy.protocolsFormLabel }}</legend>

          <SettingsGroup
            :label="copy.protocolsTitle"
            :hint="copy.protocolsHint"
            anchor="protocols"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <TransitionGroup
                    enter-active-class="animate-content-enter motion-reduce:animate-none"
                  >
                    <SettingsRow
                      key="httpPorts"
                      :title="copy.httpPortsTitle"
                      required
                      :description="copy.httpPortsDescription"
                    >
                      <MultiSelect
                        :options="ports.http"
                        v-model="form.httpPorts"
                        size="large"
                        class="w-full"
                        :placeholder="copy.httpPortsPlaceholder"
                        :display-value="portsLabel"
                        :readonly="saving"
                        required
                        :invalid="!!errors.httpPorts"
                        :aria-describedby="
                          errors.httpPorts ? 'protocols-httpPorts-message' : undefined
                        "
                        @update:model-value="clear('httpPorts')"
                      >
                        <MultiSelect.Trigger
                          id="protocols-httpPorts"
                          :aria-label="copy.httpPortsTitle"
                        />
                        <MultiSelect.Content />
                      </MultiSelect>
                      <FieldError
                        v-if="errors.httpPorts"
                        id="protocols-httpPorts-message"
                        >{{ errors.httpPorts.message }}</FieldError
                      >
                    </SettingsRow>
                    <SettingsRow
                      key="useHttps"
                      :title="copy.httpsSupportTitle"
                      :description="copy.httpsSupportDescription"
                      variant="compact"
                    >
                      <Switch
                        :model-value="form.useHttps"
                        :aria-label="copy.httpsSupportTitle"
                        :readonly="saving"
                        @update:model-value="setHttps"
                      />
                    </SettingsRow>
                    <SettingsRow
                      v-if="form.useHttps"
                      key="httpsPorts"
                      :title="copy.httpsPortsTitle"
                      required
                      :description="copy.httpsPortsDescription"
                      :depth="1"
                    >
                      <MultiSelect
                        :options="ports.https"
                        v-model="form.httpsPorts"
                        size="large"
                        class="w-full"
                        :placeholder="copy.httpsPortsPlaceholder"
                        :display-value="portsLabel"
                        :readonly="saving"
                        required
                        :invalid="!!errors.httpsPorts"
                        :aria-describedby="
                          errors.httpsPorts ? 'protocols-httpsPorts-message' : undefined
                        "
                        @update:model-value="clear('httpsPorts')"
                      >
                        <MultiSelect.Trigger
                          id="protocols-httpsPorts"
                          :aria-label="copy.httpsPortsTitle"
                        />
                        <MultiSelect.Content />
                      </MultiSelect>
                      <FieldError
                        v-if="errors.httpsPorts"
                        id="protocols-httpsPorts-message"
                        >{{ errors.httpsPorts.message }}</FieldError
                      >
                    </SettingsRow>
                    <SettingsRow
                      key="useHttp3"
                      :title="copy.http3SupportTitle"
                      :description="copy.http3SupportDescription"
                      variant="compact"
                    >
                      <Switch
                        :model-value="form.useHttp3"
                        :aria-label="copy.http3SupportTitle"
                        :readonly="saving"
                        @update:model-value="setHttp3"
                      />
                    </SettingsRow>
                    <SettingsRow
                      v-if="form.useHttp3"
                      key="http3Ports"
                      :title="copy.http3PortsTitle"
                      required
                      :description="copy.http3PortsDescription"
                      :depth="1"
                    >
                      <MultiSelect
                        :options="ports.http3"
                        v-model="form.http3Ports"
                        size="large"
                        class="w-full"
                        :placeholder="copy.http3PortsPlaceholder"
                        :display-value="portsLabel"
                        :readonly="saving"
                        required
                        :invalid="!!errors.http3Ports"
                        :aria-describedby="
                          errors.http3Ports ? 'protocols-http3Ports-message' : undefined
                        "
                        @update:model-value="clear('http3Ports')"
                      >
                        <MultiSelect.Trigger
                          id="protocols-http3Ports"
                          :aria-label="copy.http3PortsTitle"
                        />
                        <MultiSelect.Content />
                      </MultiSelect>
                      <FieldError
                        v-if="errors.http3Ports"
                        id="protocols-http3Ports-message"
                        >{{ errors.http3Ports.message }}</FieldError
                      >
                    </SettingsRow>
                    <SettingsRow
                      v-if="form.useHttps"
                      key="minimumTls"
                      :title="copy.minimumTlsTitle"
                      :description="copy.minimumTlsDescription"
                    >
                      <Select
                        :options="tlsVersions"
                        v-model="form.minimumTls"
                        size="large"
                        class="w-full"
                        :display-value="labelOf(tlsVersions)"
                        :readonly="saving"
                      >
                        <Select.Trigger :aria-label="copy.minimumTlsTitle" />
                        <Select.Content />
                      </Select>
                    </SettingsRow>
                    <SettingsRow
                      v-if="form.useHttps"
                      key="cipherSuite"
                      :title="copy.cipherSuiteTitle"
                      :description="copy.cipherSuiteDescription"
                    >
                      <Select
                        :options="cipherSuites"
                        v-model="form.cipherSuite"
                        size="large"
                        class="w-full"
                        :display-value="labelOf(cipherSuites)"
                        :readonly="saving"
                      >
                        <Select.Trigger :aria-label="copy.cipherSuiteTitle" />
                        <Select.Content />
                      </Select>
                    </SettingsRow>
                  </TransitionGroup>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>
          <ProtocolsMtlsGroup
            :revocation-lists="revocationLists"
            :labels="labels"
            @upload="uploadOpen = true"
          />
        </fieldset>
      </div>

      <SettingsSaveBar
        :visible="dirty || saving"
        :guard="leave"
        :saving="saving"
        :labels="labels"
        @save="save"
        @discard="discard"
      >
        {{ copy.protocolsChanged }}
        <span class="text-(--text-muted)">{{ copy.protocolsSaveDeploys }}</span>
      </SettingsSaveBar>
    </form>

    <ProtocolsUploadDrawer
      v-model:open="uploadOpen"
      :taken="takenNames"
      :labels="labels"
      @upload="onUpload"
    />
  </div>
</template>
