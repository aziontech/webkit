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
  import { computed } from 'vue'

  import type { ConnectorFieldErrors } from './view-connectors.connector-resource'
  import { CONNECTORS_COPY, type ConnectorsCopy } from './view-connectors.connectors-copy'
  import type { ViewConnectorsFormValues } from './view-connectors-connector-form.vue'

  export interface ViewConnectorsConnectionGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
    /** Replaces any string of the band's copy, key by key. */
    labels?: Partial<ConnectorsCopy>
  }

  const props = withDefaults(defineProps<ViewConnectorsConnectionGroupProps>(), {
    labels: () => ({})
  })

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })
  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<ConnectorsCopy>(() => ({ ...CONNECTORS_COPY, ...props.labels }))

  const transportOptions = computed(() => [
    {
      value: 'preserve',
      label: copy.value.transportPreserve,
      description: copy.value.transportPreserveDescription
    },
    {
      value: 'force_https',
      label: copy.value.transportHttps,
      description: copy.value.transportHttpsDescription
    },
    {
      value: 'force_http',
      label: copy.value.transportHttp,
      description: copy.value.transportHttpDescription
    }
  ])
</script>

<template>
  <SettingsGroup
    :label="copy.connectionTitle"
    :hint="copy.connectionHint"
    v-model:open="open"
    anchor="connection"
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            v-if="values.type === 'http'"
            :title="copy.transportTitle"
            variant="stacked"
          >
            <RadioGroup
              v-model="values.transport"
              :options="transportOptions"
              name="connector-transport"
              :aria-label="copy.transportTitle"
            />
          </SettingsRow>
          <SettingsRow
            key="host-header"
            v-if="values.type === 'http'"
            :title="copy.hostHeaderTitle"
            :description="copy.hostHeaderDescription"
          >
            <Input
              v-model="values.hostHeader"
              size="large"
              class="w-full"
              :aria-label="copy.hostHeaderTitle"
              :placeholder="copy.hostHeaderPlaceholder"
              autocomplete="off"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.pathPrefixTitle"
            :description="copy.pathPrefixDescription"
          >
            <Input
              v-model="values.pathPrefix"
              size="large"
              class="w-full"
              :aria-label="copy.pathPrefixTitle"
              :placeholder="copy.pathPrefixPlaceholder"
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
            :title="copy.connectionTimeoutTitle"
            :description="copy.connectionTimeoutDescription"
          >
            <NumberInput
              v-model="values.connectionTimeout"
              :min="1"
              :max="300"
              nullable
              size="large"
              :aria-label="copy.connectionTimeoutAriaLabel"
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
            :title="copy.readTimeoutTitle"
            :description="copy.readTimeoutDescription"
          >
            <NumberInput
              v-model="values.readTimeout"
              :min="1"
              :max="300"
              nullable
              size="large"
              :aria-label="copy.readTimeoutAriaLabel"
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
            :title="copy.followRedirectsTitle"
            variant="compact"
            :description="copy.followRedirectsDescription"
          >
            <Switch
              v-model="values.followRedirects"
              :aria-label="copy.followRedirectsTitle"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
