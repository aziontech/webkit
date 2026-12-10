<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  import type { ConnectorFieldErrors } from '../lib/connector-resource'
  import type { ViewConnectorsFormValues } from './connector-form.vue'

  export interface ViewConnectorsConnectionGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
  }

  defineProps<ViewConnectorsConnectionGroupProps>()

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })
  const open = defineModel<boolean>('open', { default: false })

  const TRANSPORT_OPTIONS = [
    {
      value: 'preserve',
      label: 'Preserve',
      description: 'Reach the origin over the protocol the visitor used.'
    },
    {
      value: 'force_https',
      label: 'HTTPS only',
      description: 'Always reach the origin over HTTPS.'
    },
    { value: 'force_http', label: 'HTTP only', description: 'Always reach the origin over HTTP.' }
  ]
</script>

<template>
  <SettingsGroup
    label="Connection"
    hint="How requests reach the origin. The defaults suit most origins."
    v-model:open="open"
    anchor="connection"
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            v-if="values.type === 'http'"
            title="Transport policy"
            variant="stacked"
          >
            <RadioGroup
              v-model="values.transport"
              :options="TRANSPORT_OPTIONS"
              name="connector-transport"
              aria-label="Transport policy"
            />
          </SettingsRow>
          <SettingsRow
            key="host-header"
            v-if="values.type === 'http'"
            title="Host header"
            description="The Host the origin receives. Leave it empty to send the visitor's host."
          >
            <Input
              v-model="values.hostHeader"
              size="large"
              class="w-full"
              aria-label="Host header"
              placeholder="origin.example.com"
              autocomplete="off"
            />
          </SettingsRow>
          <SettingsRow
            title="Path prefix"
            description="Added before every request path, such as /static."
          >
            <Input
              v-model="values.pathPrefix"
              size="large"
              class="w-full"
              aria-label="Path prefix"
              placeholder="/static"
              autocomplete="off"
              :invalid="!!errors.pathPrefix"
              :aria-describedby="errors.pathPrefix ? 'connector-path-prefix-message' : undefined"
            />
            <FieldError
              v-if="errors.pathPrefix"
              id="connector-path-prefix-message"
              >{{ errors.pathPrefix }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            title="Connection timeout"
            description="Seconds to wait for the origin to accept the connection, from 1 to 300."
          >
            <NumberInput
              v-model="values.connectionTimeout"
              :min="1"
              :max="300"
              nullable
              size="large"
              aria-label="Connection timeout in seconds"
              :invalid="!!errors.connectionTimeout"
              :aria-describedby="
                errors.connectionTimeout ? 'connector-connection-timeout-message' : undefined
              "
            />
            <FieldError
              v-if="errors.connectionTimeout"
              id="connector-connection-timeout-message"
              >{{ errors.connectionTimeout }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            title="Read timeout"
            description="Seconds to wait for the origin's answer, from 1 to 300."
          >
            <NumberInput
              v-model="values.readTimeout"
              :min="1"
              :max="300"
              nullable
              size="large"
              aria-label="Read timeout in seconds"
              :invalid="!!errors.readTimeout"
              :aria-describedby="errors.readTimeout ? 'connector-read-timeout-message' : undefined"
            />
            <FieldError
              v-if="errors.readTimeout"
              id="connector-read-timeout-message"
              >{{ errors.readTimeout }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            key="follow-redirects"
            v-if="values.type === 'http'"
            title="Follow redirects"
            variant="compact"
            description="Follow a redirect from the origin instead of passing it to the visitor."
          >
            <Switch
              v-model="values.followRedirects"
              aria-label="Follow redirects"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
