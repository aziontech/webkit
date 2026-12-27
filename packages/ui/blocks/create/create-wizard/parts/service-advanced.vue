<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import {
    labelFor,
    type ServiceWizardForm,
    type ServiceWizardNames,
    type ServiceWizardOption
  } from '../lib/service-wizard'
  import { WIZARD_COPY, type WizardCopy } from '../lib/wizard-copy'

  export interface ServiceAdvancedProps {
    /** The names the service, deployment and domain get. */
    names: ServiceWizardNames
    /** The error pages the service can bind. */
    errorPages: ServiceWizardOption[]
    /** The end of every free platform domain, with its leading dot. */
    platformDomainSuffix: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<ServiceAdvancedProps>(), { labels: () => ({}) })

  /** The domain and deployment answers. */
  const form = defineModel<ServiceWizardForm>('form', { required: true })

  /** Whether the Advanced settings are open. */
  const advancedOpen = defineModel<boolean>('advancedOpen', { required: true })

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.advanced"
    :hint="copy.advancedHint"
    v-model:open="advancedOpen"
    icon="az az-settings"
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <div class="p-(--spacing-md)">
          <Field>
            <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
              <Field.Label
                for="minimum-tls-version"
                :hint="copy.minimumTlsHint"
                >{{ copy.minimumTls }}</Field.Label
              >
            </div>
            <Select
              :options="copy.tlsVersionOptions"
              v-model="form.minimumTlsVersion"
              size="large"
              class="w-full"
              :display-value="labelFor(copy.tlsVersionOptions)"
            >
              <Select.Trigger
                id="minimum-tls-version"
                :aria-label="copy.minimumTls"
              />
              <Select.Content />
            </Select>
          </Field>
        </div>

        <div class="border-t border-(--border-default) p-(--spacing-md)">
          <Field>
            <Field.Label>{{ copy.errorPage }}</Field.Label>
            <Select
              :options="errorPages"
              v-model="form.errorPage"
              size="large"
              :placeholder="copy.errorPagePlaceholder"
              :disabled="!errorPages.length"
            >
              <Select.Trigger />
              <Select.Content />
            </Select>
            <Field.Description>{{ copy.errorPageHint }}</Field.Description>
          </Field>
        </div>

        <h3
          class="border-t border-(--border-default) px-(--spacing-md) pb-(--spacing-xs) pt-(--spacing-md) text-label-sm text-(--text-muted)"
        >
          {{ copy.behavior }}
        </h3>
        <Item.List>
          <SettingsRow
            :title="copy.allowPlatformDomain"
            variant="compact"
          >
            <template #description>
              {{
                copy.allowPlatformDomainDescription(
                  names.service ? names.service + platformDomainSuffix : copy.platformDomain
                )
              }}
            </template>
            <Switch
              v-model="form.allowPlatformDomain"
              :aria-label="copy.allowPlatformDomain"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.active"
            :description="copy.activeDescription"
            variant="compact"
          >
            <Switch
              v-model="form.active"
              :aria-label="copy.active"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
