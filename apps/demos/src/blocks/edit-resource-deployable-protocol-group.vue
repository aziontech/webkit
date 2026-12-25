<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { optionLabel } from './edit-resource.option-label'
  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import {
    sampleDeployableCipherSuites as cipherSuiteOptions,
    sampleDeployableHttp3Ports as http3PortOptions,
    sampleDeployableHttpPorts as httpPortOptions,
    sampleDeployableHttpsPorts as httpsPortOptions,
    sampleDeployableTlsVersions as tlsVersionOptions
  } from './edit-resource.sample'
  import { useDeployableSettingsContext } from './edit-resource.use-deployable-settings'

  export interface DeployableProtocolGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployableProtocolGroupProps>(), {
    labels: () => ({})
  })

  const { form, saving, secure, missing, setHttps, setHttp3 } = useDeployableSettingsContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const portsLabel = (values: number[]) =>
    values.map((value) => optionLabel([...httpPortOptions, ...httpsPortOptions])(value)).join(', ')
  const tlsVersionLabel = optionLabel(tlsVersionOptions)
  const cipherSuiteLabel = optionLabel(cipherSuiteOptions)
</script>

<template>
  <SettingsGroup
    :label="copy.protocolSettingsLabel"
    :hint="copy.deployableProtocolHint"
    anchor="protocol-settings"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.httpPortsTitle"
            required
            :description="copy.deployableHttpPortsDescription"
          >
            <MultiSelect
              :options="httpPortOptions"
              v-model="form.protocols.httpPorts"
              size="large"
              class="w-full"
              :placeholder="copy.httpPortsPlaceholder"
              :readonly="saving"
              required
              :invalid="missing.includes('httpPorts')"
              :display-value="portsLabel"
            >
              <MultiSelect.Trigger
                :aria-label="copy.httpPortsTitle"
                :aria-describedby="missing.includes('httpPorts') ? 'http-ports-message' : undefined"
              />
              <MultiSelect.Content />
            </MultiSelect>
            <FieldError
              v-if="missing.includes('httpPorts')"
              id="http-ports-message"
              >{{ copy.httpPortsRequired }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            :title="copy.httpsSupportTitle"
            :description="copy.deployableHttpsSupportDescription"
            variant="compact"
          >
            <Switch
              :model-value="form.protocols.useHttps"
              :aria-label="copy.httpsSupportTitle"
              :readonly="saving"
              @update:model-value="setHttps"
            />
          </SettingsRow>
          <SettingsRow
            v-if="form.protocols.useHttps"
            key="https-ports"
            :title="copy.httpsPortsTitle"
            required
            :description="copy.deployableHttpsPortsDescription"
          >
            <MultiSelect
              :options="httpsPortOptions"
              v-model="form.protocols.httpsPorts"
              size="large"
              class="w-full"
              :placeholder="copy.httpsPortsPlaceholder"
              :readonly="saving"
              required
              :invalid="missing.includes('httpsPorts')"
              :display-value="portsLabel"
            >
              <MultiSelect.Trigger
                :aria-label="copy.httpsPortsTitle"
                :aria-describedby="
                  missing.includes('httpsPorts') ? 'https-ports-message' : undefined
                "
              />
              <MultiSelect.Content />
            </MultiSelect>
            <FieldError
              v-if="missing.includes('httpsPorts')"
              id="https-ports-message"
              >{{ copy.httpsPortsRequired }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            :title="copy.http3SupportTitle"
            :description="copy.deployableHttp3SupportDescription"
            variant="compact"
          >
            <Switch
              :model-value="form.protocols.useHttp3"
              :aria-label="copy.http3SupportTitle"
              :readonly="saving"
              @update:model-value="setHttp3"
            />
          </SettingsRow>
          <SettingsRow
            v-if="form.protocols.useHttp3"
            key="http3-ports"
            :title="copy.http3PortsTitle"
            required
            :description="copy.http3PortsDescription"
          >
            <MultiSelect
              :options="http3PortOptions"
              v-model="form.protocols.http3Ports"
              size="large"
              class="w-full"
              :placeholder="copy.http3PortsPlaceholder"
              :readonly="saving"
              required
              :invalid="missing.includes('http3Ports')"
              :display-value="portsLabel"
            >
              <MultiSelect.Trigger
                :aria-label="copy.http3PortsTitle"
                :aria-describedby="
                  missing.includes('http3Ports') ? 'http3-ports-message' : undefined
                "
              />
              <MultiSelect.Content />
            </MultiSelect>
            <FieldError
              v-if="missing.includes('http3Ports')"
              id="http3-ports-message"
              >{{ copy.http3PortsRequired }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            v-if="secure"
            key="tls-version"
            :title="copy.minimumTlsTitle"
            :description="copy.deployableMinimumTlsDescription"
          >
            <Select
              :options="tlsVersionOptions"
              v-model="form.protocols.minimumTlsVersion"
              size="large"
              class="w-full"
              :readonly="saving"
              :display-value="tlsVersionLabel"
            >
              <Select.Trigger
                class="w-full"
                :aria-label="copy.minimumTlsTitle"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-if="secure"
            key="cipher-suite"
            :title="copy.cipherSuiteTitle"
            :description="copy.deployableCipherSuiteDescription"
          >
            <Select
              :options="cipherSuiteOptions"
              v-model="form.protocols.cipherSuite"
              size="large"
              class="w-full"
              :readonly="saving"
              :display-value="cipherSuiteLabel"
            >
              <Select.Trigger
                class="w-full"
                :aria-label="copy.cipherSuiteTitle"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
