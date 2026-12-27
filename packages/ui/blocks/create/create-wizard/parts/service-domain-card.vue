<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, useId } from 'vue'

  import type { ServiceWizardForm, ServiceWizardNames } from '../lib/service-wizard'
  import { WIZARD_COPY, type WizardCopy } from '../lib/wizard-copy'

  export interface ServiceDomainCardProps {
    /** The messages of the fields Next flagged. */
    errors: Record<string, string>
    /** The names the service, deployment and domain get. */
    names: ServiceWizardNames
    /** The end of every free platform domain, with its leading dot. */
    platformDomainSuffix: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<ServiceDomainCardProps>(), { labels: () => ({}) })

  /** The domain and deployment answers. */
  const form = defineModel<ServiceWizardForm>('form', { required: true })

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
  const address = computed(() => `https://${props.names.domain}`)

  const suffixId = `service-domain-suffix-${useId()}`

  const DOMAIN_SLOT_CLASS =
    'flex min-h-(--height-control-lg) min-w-0 items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) px-(--spacing-sm) ' +
    'data-[empty]:border-dashed'
</script>

<template>
  <Card
    :padded="false"
    :title="copy.domainTitle"
  >
    <template #default>
      <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md)">
        <ToggleGroup
          v-model="form.domainType"
          :options="copy.domainTypes"
          size="large"
          fluid
          :aria-label="copy.domainTypeLabel"
        />

        <Field
          v-if="form.domainType !== 'own'"
          required
          :invalid="!!errors.domainPrefix"
        >
          <Field.Label>{{ copy.domainPrefix }}</Field.Label>
          <Input
            v-model="form.domainPrefix"
            size="large"
            :placeholder="copy.appPlaceholder"
            :aria-describedby="suffixId"
          >
            <template #trailing>
              <span
                class="whitespace-nowrap text-label-sm text-(--text-muted)"
                aria-hidden="true"
              >
                {{ platformDomainSuffix }}
              </span>
            </template>
          </Input>
          <span
            :id="suffixId"
            hidden
            >{{ copy.domainSuffix(platformDomainSuffix) }}</span
          >
          <Field.Description>{{ errors.domainPrefix || copy.domainPrefixHint }}</Field.Description>
        </Field>

        <template v-else>
          <Field
            required
            :invalid="!!errors.domainHost"
          >
            <Field.Label>{{ copy.domainTitle }}</Field.Label>
            <Input
              v-model="form.domainHost"
              size="large"
              :placeholder="copy.domainHostPlaceholder"
            />
            <Field.Description>{{ errors.domainHost || copy.domainHostHint }}</Field.Description>
          </Field>

          <Field
            required
            :invalid="!!errors.name"
          >
            <Field.Label>{{ copy.nameTitle }}</Field.Label>
            <Input
              v-model="form.name"
              size="large"
              :placeholder="copy.appPlaceholder"
            />
            <Field.Description>{{ errors.name || copy.serviceNameHint }}</Field.Description>
          </Field>
        </template>
      </div>

      <div
        class="flex flex-col gap-(--spacing-xs) border-t border-(--border-default) p-(--spacing-md)"
      >
        <p class="text-label-sm text-(--text-default)">{{ copy.trafficArrivesOn }}</p>
        <div
          :data-empty="!names.domain || null"
          :class="DOMAIN_SLOT_CLASS"
        >
          <i
            class="az az-globe shrink-0 text-(--text-muted)"
            aria-hidden="true"
          />
          <span
            v-if="names.domain"
            class="min-w-0 truncate text-label-sm text-(--text-default)"
          >
            {{ address }}
          </span>
          <span
            v-else
            class="text-label-sm text-(--text-muted)"
          >
            {{ form.domainType !== 'own' ? copy.prefixPreviewEmpty : copy.hostPreviewEmpty }}
          </span>
        </div>
        <p class="text-label-sm text-(--text-muted)">
          {{ copy.serviceCreatedAs }}
          <span class="text-(--text-default)">{{ names.service || copy.unnamed }}</span
          >{{ copy.serviceCreatedAsEnd }}
        </p>
      </div>
    </template>
  </Card>
</template>
