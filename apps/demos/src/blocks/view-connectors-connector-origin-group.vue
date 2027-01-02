<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { addressErrors, type ConnectorFieldErrors } from './view-connectors.connector-resource'
  import { CONNECTORS_COPY, type ConnectorsCopy } from './view-connectors.connectors-copy'
  import type { ViewConnectorsAddress, ViewConnectorsFormValues } from './view-connectors-connector-form.vue'

  export interface ViewConnectorsOriginGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
    /** Flag each address that fails its check; set once a save was pressed. */
    showAddressErrors?: boolean
    /** The buckets of the account, offered for an Object Storage connector. */
    buckets?: string[]
    /** Replaces any string of the band's copy, key by key. */
    labels?: Partial<ConnectorsCopy>
  }

  const props = withDefaults(defineProps<ViewConnectorsOriginGroupProps>(), {
    showAddressErrors: false,
    buckets: () => [],
    labels: () => ({})
  })

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })

  const copy = computed<ConnectorsCopy>(() => ({ ...CONNECTORS_COPY, ...props.labels }))

  const addressColumns = computed(() => [
    {
      key: 'address',
      label: copy.value.addressColumn,
      placeholder: copy.value.addressPlaceholder,
      required: true
    },
    { key: 'port', label: copy.value.portColumn, required: true },
    { key: 'role', label: copy.value.roleColumn },
    { key: 'weight', label: copy.value.weightColumn }
  ])

  const roleOptions = computed(() => [
    { value: 'primary', label: copy.value.rolePrimary },
    { value: 'backup', label: copy.value.roleBackup }
  ])

  const methodOptions = computed(() => [
    { value: 'round_robin', label: copy.value.methodRoundRobin },
    { value: 'least_connections', label: copy.value.methodLeastConnections },
    { value: 'ip_hash', label: copy.value.methodIpHash }
  ])

  const newAddress = (): ViewConnectorsAddress => ({
    address: '',
    port: 443,
    role: 'primary',
    weight: 1
  })

  const bucketOptions = computed(() => props.buckets.map((value) => ({ value, label: value })))
  const rowErrors = computed(() =>
    props.showAddressErrors
      ? values.value.addresses.map((row) => addressErrors(row, copy.value))
      : []
  )
  const methodLabel = (value: string) =>
    methodOptions.value.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <SettingsGroup
    :label="copy.originTitle"
    :hint="
      values.type === 'http'
        ? copy.originHttpHint
        : values.type === 'storage'
          ? copy.originStorageHint
          : copy.originLiveIngestHint
    "
    anchor="origin"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <template v-if="values.type === 'http'">
            <SettingsRow
              :title="copy.addressesTitle"
              required
              variant="stacked"
              :description="copy.addressesDescription"
            >
              <AttributeEditor
                id="connector-addresses"
                v-model:items="values.addresses"
                :definition="addressColumns"
                :new-item="newAddress"
                :min-items="1"
                :limit="20"
                :errors="rowErrors"
                :add-button-label="copy.addAddress"
                :remove-button-label="copy.removeAddress"
                :aria-label="copy.addressesTitle"
              >
                <template #cell-port="{ value, update, invalid }">
                  <NumberInput
                    :model-value="value"
                    :min="1"
                    :max="65535"
                    :show-buttons="false"
                    nullable
                    :aria-label="copy.portColumn"
                    :invalid="invalid"
                    @update:model-value="update"
                  />
                </template>
                <template #cell-role="{ value, update }">
                  <Select
                    :model-value="value"
                    :options="roleOptions"
                    @update:model-value="update"
                  >
                    <Select.Trigger :aria-label="copy.roleColumn" />
                    <Select.Content />
                  </Select>
                </template>
                <template #cell-weight="{ value, update, invalid }">
                  <NumberInput
                    :model-value="value"
                    :min="1"
                    :max="10"
                    nullable
                    :aria-label="copy.weightColumn"
                    :invalid="invalid"
                    @update:model-value="update"
                  />
                </template>
              </AttributeEditor>
              <FieldError
                v-if="errors.addresses"
                id="connector-addresses-message"
                >{{ errors.addresses }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              :title="copy.loadBalancerTitle"
              variant="compact"
              :description="copy.loadBalancerDescription"
            >
              <Switch
                v-model="values.loadBalancer"
                :aria-label="copy.loadBalancerTitle"
              />
            </SettingsRow>
            <template v-if="values.loadBalancer">
              <SettingsRow
                :title="copy.methodTitle"
                :depth="1"
                :description="copy.methodDescription"
              >
                <Select
                  v-model="values.balanceMethod"
                  :options="methodOptions"
                  :display-value="methodLabel"
                  size="large"
                  class="w-full"
                >
                  <Select.Trigger :aria-label="copy.methodTitle" />
                  <Select.Content />
                </Select>
              </SettingsRow>
              <SettingsRow
                :title="copy.retriesTitle"
                :depth="1"
                :description="copy.retriesDescription"
              >
                <NumberInput
                  v-model="values.maxRetries"
                  :min="0"
                  :max="5"
                  size="large"
                  :aria-label="copy.retriesTitle"
                />
              </SettingsRow>
            </template>
          </template>
          <template v-else-if="values.type === 'storage'">
            <SettingsRow
              :title="copy.bucketTitle"
              required
              :description="copy.bucketDescription"
            >
              <Select
                v-model="values.bucket"
                :options="bucketOptions"
                :placeholder="copy.bucketPlaceholder"
                size="large"
                class="w-full"
                required
                :invalid="!!errors.bucket"
              >
                <Select.Trigger
                  :aria-label="copy.bucketTitle"
                  :aria-describedby="errors.bucket ? 'connector-bucket-message' : undefined"
                />
                <Select.Content />
              </Select>
              <FieldError
                v-if="errors.bucket"
                id="connector-bucket-message"
                >{{ errors.bucket }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              :title="copy.prefixTitle"
              :description="copy.prefixDescription"
            >
              <Input
                v-model="values.prefix"
                size="large"
                class="w-full"
                :aria-label="copy.prefixTitle"
                :placeholder="copy.prefixPlaceholder"
                autocomplete="off"
              />
            </SettingsRow>
          </template>
          <SettingsRow
            v-else
            :title="copy.endpointTitle"
            required
            :description="copy.endpointDescription"
          >
            <Input
              v-model="values.endpoint"
              size="large"
              class="w-full"
              :aria-label="copy.endpointTitle"
              :placeholder="copy.endpointPlaceholder"
              autocomplete="off"
              required
              :invalid="!!errors.endpoint"
              :aria-describedby="errors.endpoint ? 'connector-endpoint-message' : undefined"
            />
            <FieldError
              v-if="errors.endpoint"
              id="connector-endpoint-message"
              >{{ errors.endpoint }}</FieldError
            >
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
