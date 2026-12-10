<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  import type { ConnectorFieldErrors } from '../lib/connector-resource'
  import type { ViewConnectorsFormValues } from './connector-form.vue'

  export interface ViewConnectorsGeneralGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
    /** The type cannot change once the connector exists. */
    lockType?: boolean
  }

  withDefaults(defineProps<ViewConnectorsGeneralGroupProps>(), { lockType: false })

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })

  const typeOptions = [
    {
      value: 'http',
      label: 'HTTP',
      description: 'Your own servers, by hostname or IP address, with load balancing and failover.'
    },
    {
      value: 'storage',
      label: 'Object Storage',
      description: 'A bucket in your account; files are served as they are stored.'
    },
    {
      value: 'live_ingest',
      label: 'Live Ingest',
      description: 'The ingest endpoint of a live stream.'
    }
  ]
</script>

<template>
  <SettingsGroup
    label="General"
    hint="Name the connector and choose what it sends requests to. Applications pick it by name."
    anchor="general"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Name"
            required
            description="A unique name, shown where applications choose a connector."
          >
            <Input
              v-model="values.name"
              size="large"
              class="w-full"
              aria-label="Name"
              placeholder="acme-store-origin"
              autocomplete="off"
              required
              :invalid="!!errors.name"
              :aria-describedby="errors.name ? 'connector-name-message' : undefined"
            />
            <FieldError
              v-if="errors.name"
              id="connector-name-message"
              >{{ errors.name }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            title="Type"
            variant="stacked"
            :description="
              lockType
                ? 'The type cannot change after the connector is created; create another connector for a different target.'
                : ''
            "
          >
            <RadioGroup
              v-model="values.type"
              :options="typeOptions"
              variant="card"
              name="connector-type"
              aria-label="Type"
              :disabled="lockType"
            />
          </SettingsRow>
          <SettingsRow
            title="Active"
            variant="compact"
            description="An inactive connector keeps its settings; applications that route to it get an error page."
          >
            <Switch
              v-model="values.active"
              aria-label="Active"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
