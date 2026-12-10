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

  import { addressErrors, type ConnectorFieldErrors } from '../lib/connector-resource'
  import type { ViewConnectorsAddress, ViewConnectorsFormValues } from './connector-form.vue'

  export interface ViewConnectorsOriginGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
    /** Flag each address that fails its check; set once a save was pressed. */
    showAddressErrors?: boolean
    /** The buckets of the account, offered for an Object Storage connector. */
    buckets?: string[]
  }

  const props = withDefaults(defineProps<ViewConnectorsOriginGroupProps>(), {
    showAddressErrors: false,
    buckets: () => []
  })

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })

  const ADDRESS_COLUMNS = [
    { key: 'address', label: 'Address', placeholder: 'origin.example.com', required: true },
    { key: 'port', label: 'Port', required: true },
    { key: 'role', label: 'Role' },
    { key: 'weight', label: 'Weight' }
  ]

  const ROLE_OPTIONS = [
    { value: 'primary', label: 'Primary' },
    { value: 'backup', label: 'Backup' }
  ]

  const METHOD_OPTIONS = [
    { value: 'round_robin', label: 'Round robin' },
    { value: 'least_connections', label: 'Least connections' },
    { value: 'ip_hash', label: 'IP hash' }
  ]

  const newAddress = (): ViewConnectorsAddress => ({
    address: '',
    port: 443,
    role: 'primary',
    weight: 1
  })

  const bucketOptions = computed(() => props.buckets.map((value) => ({ value, label: value })))
  const rowErrors = computed(() =>
    props.showAddressErrors ? values.value.addresses.map((row) => addressErrors(row)) : []
  )
  const methodLabel = (value: string) =>
    METHOD_OPTIONS.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <SettingsGroup
    label="Origin"
    :hint="
      values.type === 'http'
        ? 'The servers that answer the requests. Backups take traffic only when every primary fails.'
        : values.type === 'storage'
          ? 'The bucket the files are read from, and the folder inside it.'
          : 'The endpoint the stream is pulled from.'
    "
    anchor="origin"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <template v-if="values.type === 'http'">
            <SettingsRow
              title="Addresses"
              required
              variant="stacked"
              description="Hostnames or IP addresses, each with its port. A higher weight gets more of the traffic."
            >
              <AttributeEditor
                id="connector-addresses"
                v-model:items="values.addresses"
                :definition="ADDRESS_COLUMNS"
                :new-item="newAddress"
                :min-items="1"
                :limit="20"
                :errors="rowErrors"
                add-button-label="Add address"
                remove-button-label="Remove address"
                aria-label="Addresses"
              >
                <template #cell-port="{ value, update, invalid }">
                  <NumberInput
                    :model-value="value"
                    :min="1"
                    :max="65535"
                    :show-buttons="false"
                    nullable
                    aria-label="Port"
                    :invalid="invalid"
                    @update:model-value="update"
                  />
                </template>
                <template #cell-role="{ value, update }">
                  <Select
                    :model-value="value"
                    :options="ROLE_OPTIONS"
                    @update:model-value="update"
                  >
                    <Select.Trigger aria-label="Role" />
                    <Select.Content />
                  </Select>
                </template>
                <template #cell-weight="{ value, update, invalid }">
                  <NumberInput
                    :model-value="value"
                    :min="1"
                    :max="10"
                    nullable
                    aria-label="Weight"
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
              title="Load balancer"
              variant="compact"
              description="Spread the requests across the primary addresses instead of sending them all to the first."
            >
              <Switch
                v-model="values.loadBalancer"
                aria-label="Load balancer"
              />
            </SettingsRow>
            <template v-if="values.loadBalancer">
              <SettingsRow
                title="Method"
                :depth="1"
                description="How the next address is picked."
              >
                <Select
                  v-model="values.balanceMethod"
                  :options="METHOD_OPTIONS"
                  :display-value="methodLabel"
                  size="large"
                  class="w-full"
                >
                  <Select.Trigger aria-label="Method" />
                  <Select.Content />
                </Select>
              </SettingsRow>
              <SettingsRow
                title="Retries"
                :depth="1"
                description="How many other addresses a failed request tries before it returns an error."
              >
                <NumberInput
                  v-model="values.maxRetries"
                  :min="0"
                  :max="5"
                  size="large"
                  aria-label="Retries"
                />
              </SettingsRow>
            </template>
          </template>
          <template v-else-if="values.type === 'storage'">
            <SettingsRow
              title="Bucket"
              required
              description="An Object Storage bucket of this account."
            >
              <Select
                v-model="values.bucket"
                :options="bucketOptions"
                placeholder="Select a bucket"
                size="large"
                class="w-full"
                required
                :invalid="!!errors.bucket"
              >
                <Select.Trigger
                  aria-label="Bucket"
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
              title="Prefix"
              description="The folder the files are read from. Leave it empty to read from the root of the bucket."
            >
              <Input
                v-model="values.prefix"
                size="large"
                class="w-full"
                aria-label="Prefix"
                placeholder="/public"
                autocomplete="off"
              />
            </SettingsRow>
          </template>
          <SettingsRow
            v-else
            title="Endpoint"
            required
            description="The hostname the live stream is ingested on."
          >
            <Input
              v-model="values.endpoint"
              size="large"
              class="w-full"
              aria-label="Endpoint"
              placeholder="ingest.example.com"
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
